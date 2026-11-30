import logging
from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy import desc
from sqlalchemy.orm import Session
from app.config import (
    LINE_CHANNEL_ACCESS_TOKEN,
    LINE_CHANNEL_SECRET,
    LINE_GROUP_ID,
    LINE_DEBUG_GROUP_ID,
    PUBLIC_WEB_URL,
)
from app.database import get_db
from app.dependencies import require_admin
from app.models.job import Job
from app.models.user import User
from app.utils.line_messaging import (
    build_jobs_carousel,
    build_menu_flex_card,
    build_quick_reply,
    push_job_announcement,
    reply_line_messages,
    verify_line_signature,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/line", tags=["LINE Messaging"])


@router.get("/status/")
@router.get("/status", include_in_schema=False)
def line_status(_: User = Depends(require_admin)):
    configured = bool(LINE_CHANNEL_ACCESS_TOKEN and LINE_GROUP_ID)
    return {
        "configured": configured,
        "webhook_configured": bool(LINE_CHANNEL_SECRET),
        "has_group_id": bool(LINE_GROUP_ID),
        "mode": "group" if configured else "unconfigured",
    }


@router.post("/announce/{job_id}/")
@router.post("/announce/{job_id}", include_in_schema=False)
def announce_job_to_line(
    job_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found.",
        )

    result = push_job_announcement(job)
    if not result["sent"]:
        code = (
            status.HTTP_503_SERVICE_UNAVAILABLE
            if result["mode"] == "unconfigured"
            else status.HTTP_502_BAD_GATEWAY
        )
        raise HTTPException(status_code=code, detail=result["detail"])

    return result


@router.post("/webhook/")
@router.post("/webhook", include_in_schema=False)
async def line_webhook(
    request: Request,
    x_line_signature: str = Header(None, alias="X-Line-Signature"),
    db: Session = Depends(get_db),
):
    body = await request.body()

    # Verify HMAC-SHA256 signature from LINE Platform
    if not verify_line_signature(body, x_line_signature):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid LINE webhook signature.",
        )

    payload = await request.json()
    events = payload.get("events", [])

    # LINE Console sends an empty events[] array when clicking "Verify"
    if not events:
        return {"status": "ok"}

    for event in events:
        event_type = event.get("type")
        reply_token = event.get("replyToken")
        source = event.get("source", {})
        source_type = source.get("type")  # "user" | "group" | "room"

        # 1. Bot joined a LINE Group -> log Group ID privately to server logs only
        if event_type == "join" and source_type == "group":
            group_id = source.get("groupId", "")
            logger.info("LINE Bot joined groupId: %s", group_id)
            print(f"[LINE WEBHOOK] Joined LINE Group! LINE_GROUP_ID={group_id}", flush=True)
            welcome_text = (
                "Hello! PSU Part-Time Job Hub Bot is now active in this group "
                "and will share official campus part-time job announcements here."
            )
            if LINE_DEBUG_GROUP_ID:
                welcome_text += f"\n\n[Debug] LINE_GROUP_ID={group_id}"
            reply_line_messages(reply_token, [{"type": "text", "text": welcome_text}])
            continue

        # 2. Student followed (added/unblocked) the bot -> send PSU Welcome Menu Card
        if event_type == "follow" and source_type == "user":
            try:
                menu_msg = build_menu_flex_card()
                menu_msg["quickReply"] = build_quick_reply()
                reply_line_messages(reply_token, [menu_msg])
            except Exception:
                logger.exception("Failed to handle LINE follow event")
                reply_line_messages(
                    reply_token,
                    [
                        {
                            "type": "text",
                            "text": f"Welcome to PSU Part-Time Job Hub! Tap a button below to browse open shifts or visit {PUBLIC_WEB_URL}/jobs",
                            "quickReply": build_quick_reply(),
                        }
                    ],
                )
            continue

        # 3. Text message events
        if event_type == "message" and event.get("message", {}).get("type") == "text":
            text_msg = event["message"].get("text", "").strip()
            lower_msg = text_msg.lower()

            # Group command helper: !groupid (logs to server; only replies in chat if LINE_DEBUG_GROUP_ID=true)
            if source_type == "group":
                if lower_msg in ("!groupid", "/groupid", "!setup"):
                    group_id = source.get("groupId", "")
                    print(f"[LINE WEBHOOK] Group ID requested: LINE_GROUP_ID={group_id}", flush=True)
                    if LINE_DEBUG_GROUP_ID:
                        reply_line_messages(
                            reply_token,
                            [{"type": "text", "text": f"[Debug] LINE_GROUP_ID={group_id}"}],
                        )
                continue

            # 1-on-1 Student Self-Service Chatbot (0 quota — Unlimited!)
            if source_type == "user":
                try:
                    # Help / Menu / Greeting -> PSU Welcome Menu Card
                    if lower_msg in ("hi", "hello", "hey", "?") or any(
                        k in lower_msg for k in ("help", "menu", "เมนู", "ช่วย", "สวัสดี")
                    ):
                        menu_msg = build_menu_flex_card()
                        menu_msg["quickReply"] = build_quick_reply()
                        reply_line_messages(reply_token, [menu_msg])
                        continue

                    if any(k in lower_msg for k in ("campus", "internal", "ในมอ", "ในวิทยาเขต")):
                        jobs = (
                            db.query(Job)
                            .filter(
                                Job.is_active == True,
                                Job.status == "OPEN",
                                Job.job_type == "INTERNAL",
                            )
                            .order_by(desc(Job.created_at))
                            .limit(5)
                            .all()
                        )
                        alt_text = "On-Campus PSU Part-Time Jobs"
                        empty_text = (
                            f"There are currently no open on-campus shifts. "
                            f"Try Latest Jobs or visit {PUBLIC_WEB_URL}/jobs"
                        )
                    elif any(k in lower_msg for k in ("top", "high", "pay", "เงิน", "สูงสุด")):
                        jobs = (
                            db.query(Job)
                            .filter(Job.is_active == True, Job.status == "OPEN")
                            .order_by(desc(Job.compensation_amount), desc(Job.created_at))
                            .limit(5)
                            .all()
                        )
                        alt_text = "Top Paying PSU Part-Time Jobs"
                        empty_text = (
                            f"There are currently no open campus shifts. "
                            f"Check back soon at {PUBLIC_WEB_URL}/jobs"
                        )
                    else:
                        jobs = (
                            db.query(Job)
                            .filter(Job.is_active == True, Job.status == "OPEN")
                            .order_by(desc(Job.created_at))
                            .limit(5)
                            .all()
                        )
                        alt_text = "Latest Open PSU Part-Time Jobs"
                        empty_text = (
                            f"There are currently no open campus shifts. "
                            f"Check back soon at {PUBLIC_WEB_URL}/jobs"
                        )

                    if not jobs:
                        reply_line_messages(
                            reply_token,
                            [
                                {
                                    "type": "text",
                                    "text": empty_text,
                                    "quickReply": build_quick_reply(),
                                }
                            ],
                        )
                    else:
                        carousel_msg = build_jobs_carousel(jobs, alt_text=alt_text)
                        carousel_msg["quickReply"] = build_quick_reply()
                        reply_line_messages(reply_token, [carousel_msg])
                except Exception:
                    logger.exception("Error processing 1-on-1 LINE message: %s", text_msg)
                    reply_line_messages(
                        reply_token,
                        [
                            {
                                "type": "text",
                                "text": "Sorry, something went wrong while fetching jobs. Please tap a menu button below to try again.",
                                "quickReply": build_quick_reply(),
                            }
                        ],
                    )

    return {"status": "ok"}

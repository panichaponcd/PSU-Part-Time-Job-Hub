import base64
import hashlib
import hmac
import logging
import random
from typing import Any, Dict, List, Optional
import requests
from app.config import (
    LINE_CHANNEL_ACCESS_TOKEN,
    LINE_CHANNEL_SECRET,
    LINE_GROUP_ID,
    PUBLIC_WEB_URL,
)
from app.models.job import Job

logger = logging.getLogger(__name__)

LINE_API_BASE = "https://api.line.me/v2/bot/message"
LINE_TIMEOUT_SECONDS = 10

THAI_ANNOUNCEMENT_INTROS: List[str] = [
    "🔥 มีงานพาร์ทไทม์เปิดรับสมัครใหม่จ้า! เต็มปุ๊บ ปิดรับปั๊บ กดดูรายละเอียดและสมัครได้เลยด้านล่าง 👇",
    "📢 งานใหม่มาแล้วจ้าาา! ใครว่างวันไหนลองเช็กรายละเอียดแล้วรีบสมัครเลยนะ 👇",
    "👋 ใครกำลังหางานพาร์ทไทม์ยกมือขึ้น! มีตำแหน่งเปิดรับใหม่ รีบกดสมัครก่อนเต็มน้า 👇",
    "✨ อัปเดตงานพาร์ทไทม์ใหม่จาก PSU Phuket Job Hub จ้า! ดูค่าตอบแทนและตารางงานด้านล่างได้เลย 👇",
    "💰 โอกาสหารายได้เสริมมาแล้ว! มีงานใหม่เปิดรับสมัคร กดดูรายละเอียดแล้วจองสิทธิ์ได้เลย 👇",
]


def verify_line_signature(body: bytes, signature: Optional[str]) -> bool:
    """Cryptographically verify the X-Line-Signature header using HMAC-SHA256."""
    if not LINE_CHANNEL_SECRET or not signature:
        return False
    digest = hmac.new(
        LINE_CHANNEL_SECRET.encode("utf-8"),
        body,
        hashlib.sha256,
    ).digest()
    expected = base64.b64encode(digest).decode("utf-8")
    return hmac.compare_digest(expected, signature)


def _format_schedule_lines(job: Job) -> List[str]:
    """Return up to 3 formatted shift schedule lines (matching real PSU LINE group format)."""
    if not job.schedules:
        return [f"Term {job.academic_term}/{job.academic_year}"]
    ordered = sorted(job.schedules, key=lambda s: (s.date, s.start_time))
    lines = [
        f"{s.date.strftime('%d %b %Y')} • {s.start_time.strftime('%H:%M')}–{s.end_time.strftime('%H:%M')}"
        for s in ordered[:3]
    ]
    if len(ordered) > 3:
        lines.append(f"+{len(ordered) - 3} more shift(s) on web")
    return lines


def _resolve_poster_url(job: Job) -> Optional[str]:
    """Return a valid HTTPS image URL for LINE Flex hero, prefixing relative /media and /api/media paths."""
    raw = (job.poster_image_url or "").strip()
    if not raw:
        return None
    if raw.startswith("https://"):
        return raw
    if raw.startswith(("/media/", "/api/media/")) and PUBLIC_WEB_URL.startswith("https://"):
        return f"{PUBLIC_WEB_URL}{raw}"
    return None


def build_job_flex_bubble(job: Job) -> Dict[str, Any]:
    """
    Build a clean, timeless LINE Flex Message Bubble containing only fixed job
    details (thumbnail, title, duties preview, allowance, dates/times, location).
    Live status and seat counts stay on the web app so sent messages never go stale.
    """
    allowance = f"฿{float(job.compensation_amount):,.0f} / Shift"
    job_url = f"{PUBLIC_WEB_URL}/jobs/{job.id}"
    org_name = job.organization_name or "PSU Phuket Campus"
    poster_url = _resolve_poster_url(job)

    # Top Banner: Clean Hero Poster with bottom scrim, or PSU Navy gradient header if no poster
    if poster_url:
        top_section: Dict[str, Any] = {
            "type": "box",
            "layout": "vertical",
            "contents": [
                {
                    "type": "image",
                    "url": poster_url,
                    "size": "full",
                    "aspectMode": "cover",
                    "aspectRatio": "20:11",
                    "gravity": "center",
                    "action": {"type": "uri", "uri": job_url},
                },
                {
                    "type": "box",
                    "layout": "vertical",
                    "position": "absolute",
                    "offsetBottom": "0px",
                    "offsetStart": "0px",
                    "offsetEnd": "0px",
                    "height": "55%",
                    "background": {
                        "type": "linearGradient",
                        "angle": "0deg",
                        "startColor": "#0B132BE6",
                        "endColor": "#0B132B00",
                    },
                    "contents": [],
                },
                {
                    "type": "box",
                    "layout": "vertical",
                    "position": "absolute",
                    "offsetBottom": "12px",
                    "offsetStart": "14px",
                    "offsetEnd": "14px",
                    "contents": [
                        {
                            "type": "text",
                            "text": "PSU PART-TIME JOB HUB",
                            "color": "#38BDF8",
                            "size": "xxs",
                            "weight": "bold",
                        },
                        {
                            "type": "text",
                            "text": org_name[:60],
                            "color": "#FFFFFF",
                            "size": "xs",
                            "weight": "bold",
                            "wrap": True,
                        },
                    ],
                },
            ],
        }
    else:
        top_section = {
            "type": "box",
            "layout": "vertical",
            "paddingAll": "16px",
            "spacing": "xs",
            "background": {
                "type": "linearGradient",
                "angle": "135deg",
                "startColor": "#002D62",
                "endColor": "#0B132B",
            },
            "contents": [
                {
                    "type": "text",
                    "text": "PSU PART-TIME JOB HUB",
                    "color": "#38BDF8",
                    "size": "xxs",
                    "weight": "bold",
                },
                {
                    "type": "text",
                    "text": org_name[:60],
                    "color": "#FFFFFF",
                    "size": "sm",
                    "weight": "bold",
                    "wrap": True,
                },
            ],
        }

    # Schedule lines + Location
    detail_contents: List[Dict[str, Any]] = [
        {
            "type": "text",
            "text": f"📅  {line}",
            "size": "xs",
            "color": "#334155",
            "wrap": True,
        }
        for line in _format_schedule_lines(job)
    ]
    detail_contents.append(
        {
            "type": "text",
            "text": f"📍  {job.location_type or 'PSU Phuket Campus'}",
            "size": "xs",
            "color": "#334155",
            "wrap": True,
        }
    )

    body_contents: List[Dict[str, Any]] = [
        {
            "type": "text",
            "text": job.title[:80],
            "weight": "bold",
            "size": "md",
            "color": "#0F172A",
            "wrap": True,
        },
    ]

    # Brief Duties / Description snippet
    clean_desc = " ".join((job.description or "").split())
    if clean_desc:
        body_contents.append(
            {
                "type": "text",
                "text": clean_desc[:140] + ("…" if len(clean_desc) > 140 else ""),
                "size": "xs",
                "color": "#64748B",
                "wrap": True,
                "maxLines": 2,
            }
        )

    # Compact Emerald Allowance Pill
    body_contents.append(
        {
            "type": "box",
            "layout": "horizontal",
            "margin": "md",
            "backgroundColor": "#ECFDF5",
            "borderColor": "#A7F3D0",
            "borderWidth": "1px",
            "cornerRadius": "99px",
            "paddingStart": "12px",
            "paddingEnd": "12px",
            "paddingTop": "7px",
            "paddingBottom": "7px",
            "alignItems": "center",
            "contents": [
                {
                    "type": "text",
                    "text": "💰 Allowance",
                    "size": "xs",
                    "color": "#047857",
                    "weight": "bold",
                    "flex": 1,
                },
                {
                    "type": "text",
                    "text": allowance,
                    "size": "sm",
                    "color": "#059669",
                    "weight": "bold",
                    "align": "end",
                    "flex": 1,
                },
            ],
        }
    )

    # Schedules & Location block
    body_contents.append(
        {
            "type": "box",
            "layout": "vertical",
            "margin": "md",
            "spacing": "xs",
            "contents": detail_contents,
        }
    )

    return {
        "type": "bubble",
        "size": "mega",
        "body": {
            "type": "box",
            "layout": "vertical",
            "paddingAll": "0px",
            "contents": [
                top_section,
                {
                    "type": "box",
                    "layout": "vertical",
                    "paddingAll": "14px",
                    "spacing": "sm",
                    "contents": body_contents,
                },
            ],
        },
        "footer": {
            "type": "box",
            "layout": "vertical",
            "paddingStart": "14px",
            "paddingEnd": "14px",
            "paddingTop": "0px",
            "paddingBottom": "14px",
            "contents": [
                {
                    "type": "box",
                    "layout": "vertical",
                    "backgroundColor": "#002D62",
                    "cornerRadius": "99px",
                    "paddingTop": "10px",
                    "paddingBottom": "10px",
                    "alignItems": "center",
                    "justifyContent": "center",
                    "action": {
                        "type": "uri",
                        "label": "View Details & Apply",
                        "uri": job_url,
                    },
                    "contents": [
                        {
                            "type": "text",
                            "text": "View Details & Apply",
                            "color": "#FFFFFF",
                            "size": "sm",
                            "weight": "bold",
                            "align": "center",
                        }
                    ],
                }
            ],
        },
    }


def build_jobs_carousel(jobs: List[Job], alt_text: str = "PSU Phuket Open Part-Time Jobs") -> Dict[str, Any]:
    """Wrap up to 5 open jobs in a swipeable LINE Flex Carousel."""
    bubbles = [build_job_flex_bubble(j) for j in jobs[:5]]
    return {
        "type": "flex",
        "altText": alt_text,
        "contents": {
            "type": "carousel",
            "contents": bubbles,
        },
    }


def build_menu_flex_card() -> Dict[str, Any]:
    """Build the PSU-branded Welcome / Help Menu Flex Card for 1-on-1 DMs."""
    web_url = f"{PUBLIC_WEB_URL}/jobs"

    def _menu_row(
        label: str,
        action_text: str,
        bg_color: str,
        border_color: str,
        text_color: str,
        chevron_color: str,
    ) -> Dict[str, Any]:
        return {
            "type": "box",
            "layout": "horizontal",
            "backgroundColor": bg_color,
            "borderColor": border_color,
            "borderWidth": "1px",
            "cornerRadius": "12px",
            "paddingAll": "12px",
            "alignItems": "center",
            "action": {
                "type": "message",
                "label": label[:40],
                "text": action_text,
            },
            "contents": [
                {
                    "type": "text",
                    "text": label,
                    "size": "sm",
                    "weight": "bold",
                    "color": text_color,
                    "flex": 1,
                },
                {
                    "type": "text",
                    "text": "›",
                    "size": "md",
                    "weight": "bold",
                    "color": chevron_color,
                    "flex": 0,
                },
            ],
        }

    bubble: Dict[str, Any] = {
        "type": "bubble",
        "size": "mega",
        "body": {
            "type": "box",
            "layout": "vertical",
            "paddingAll": "0px",
            "contents": [
                {
                    "type": "box",
                    "layout": "vertical",
                    "paddingAll": "18px",
                    "spacing": "xs",
                    "background": {
                        "type": "linearGradient",
                        "angle": "135deg",
                        "startColor": "#002D62",
                        "endColor": "#0B132B",
                    },
                    "contents": [
                        {
                            "type": "text",
                            "text": "PSU PHUKET CAMPUS",
                            "color": "#38BDF8",
                            "size": "xxs",
                            "weight": "bold",
                        },
                        {
                            "type": "text",
                            "text": "PSU Part-Time Job Hub Bot",
                            "color": "#FFFFFF",
                            "size": "lg",
                            "weight": "bold",
                            "wrap": True,
                        },
                        {
                            "type": "text",
                            "text": "Browse open campus shifts anytime — free & instant.",
                            "color": "#CBD5E1",
                            "size": "xs",
                            "wrap": True,
                            "margin": "xs",
                        },
                    ],
                },
                {
                    "type": "box",
                    "layout": "vertical",
                    "paddingAll": "14px",
                    "spacing": "sm",
                    "contents": [
                        _menu_row(
                            label="📋  Latest Open Jobs",
                            action_text="jobs",
                            bg_color="#F8FAFC",
                            border_color="#E2E8F0",
                            text_color="#0F172A",
                            chevron_color="#94A3B8",
                        ),
                        _menu_row(
                            label="💰  Highest Allowance",
                            action_text="top",
                            bg_color="#ECFDF5",
                            border_color="#A7F3D0",
                            text_color="#047857",
                            chevron_color="#10B981",
                        ),
                        _menu_row(
                            label="🏫  On-Campus Only",
                            action_text="campus",
                            bg_color="#EFF6FF",
                            border_color="#BFDBFE",
                            text_color="#1D4ED8",
                            chevron_color="#60A5FA",
                        ),
                    ],
                },
            ],
        },
        "footer": {
            "type": "box",
            "layout": "vertical",
            "paddingStart": "14px",
            "paddingEnd": "14px",
            "paddingTop": "0px",
            "paddingBottom": "14px",
            "contents": [
                {
                    "type": "box",
                    "layout": "vertical",
                    "backgroundColor": "#002D62",
                    "cornerRadius": "99px",
                    "paddingTop": "11px",
                    "paddingBottom": "11px",
                    "alignItems": "center",
                    "justifyContent": "center",
                    "action": {
                        "type": "uri",
                        "label": "Open PSU Job Hub Web",
                        "uri": web_url,
                    },
                    "contents": [
                        {
                            "type": "text",
                            "text": "🌐  Open PSU Job Hub Web",
                            "color": "#FFFFFF",
                            "size": "sm",
                            "weight": "bold",
                            "align": "center",
                        }
                    ],
                }
            ],
        },
    }

    return {
        "type": "flex",
        "altText": "PSU Part-Time Job Hub — Main Menu",
        "contents": bubble,
    }


def build_quick_reply() -> Dict[str, Any]:
    """Embedded Quick Reply buttons for 1-on-1 student self-service queries."""
    return {
        "items": [
            {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "📋 Latest Jobs",
                    "text": "jobs",
                },
            },
            {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "💰 Top Pay",
                    "text": "top",
                },
            },
            {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "🏫 On-Campus",
                    "text": "campus",
                },
            },
            {
                "type": "action",
                "action": {
                    "type": "uri",
                    "label": "🌐 Web Hub",
                    "uri": f"{PUBLIC_WEB_URL}/jobs",
                },
            },
            {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "❓ Help",
                    "text": "help",
                },
            },
        ]
    }


def _line_headers() -> Dict[str, str]:
    return {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {LINE_CHANNEL_ACCESS_TOKEN}",
    }


def push_job_announcement(job: Job, target_group_id: Optional[str] = None) -> Dict[str, Any]:
    """
    Announce a job strictly to the configured campus LINE Group (O(1) quota:
    1 message per post regardless of group size). Never broadcasts to 1-on-1 DMs.
    """
    if not LINE_CHANNEL_ACCESS_TOKEN:
        return {
            "sent": False,
            "mode": "unconfigured",
            "detail": "LINE_CHANNEL_ACCESS_TOKEN is not configured on the server.",
        }

    group_id = (target_group_id or LINE_GROUP_ID or "").strip()
    if not group_id:
        return {
            "sent": False,
            "mode": "unconfigured",
            "detail": "LINE_GROUP_ID is not configured. Invite the bot to your LINE Group (or send !groupid in the group) and add LINE_GROUP_ID to .env.",
        }

    intro_message = {
        "type": "text",
        "text": random.choice(THAI_ANNOUNCEMENT_INTROS),
    }

    flex_message = {
        "type": "flex",
        "altText": f"New PSU Part-Time Job: {job.title} (฿{float(job.compensation_amount):,.0f})",
        "contents": build_job_flex_bubble(job),
    }

    try:
        resp = requests.post(
            f"{LINE_API_BASE}/push",
            headers=_line_headers(),
            json={"to": group_id, "messages": [intro_message, flex_message]},
            timeout=LINE_TIMEOUT_SECONDS,
        )

        if 200 <= resp.status_code < 300:
            return {
                "sent": True,
                "mode": "group",
                "detail": "Job announcement sent to LINE Group!",
            }

        logger.warning("LINE API returned %s: %s", resp.status_code, resp.text)
        return {
            "sent": False,
            "mode": "group",
            "detail": f"LINE API error ({resp.status_code}): {resp.text}",
        }
    except Exception as exc:
        logger.exception("Failed to send LINE announcement")
        return {
            "sent": False,
            "mode": "error",
            "detail": f"Could not reach LINE Messaging API: {exc}",
        }


def reply_line_messages(reply_token: str, messages: List[Dict[str, Any]]) -> bool:
    """Send a free, unlimited webhook reply using a replyToken."""
    if not LINE_CHANNEL_ACCESS_TOKEN or not reply_token:
        return False
    try:
        resp = requests.post(
            f"{LINE_API_BASE}/reply",
            headers=_line_headers(),
            json={"replyToken": reply_token, "messages": messages},
            timeout=LINE_TIMEOUT_SECONDS,
        )
        if 200 <= resp.status_code < 300:
            return True
        logger.warning("LINE reply API returned %s: %s", resp.status_code, resp.text)
        return False
    except Exception:
        logger.exception("Failed to send LINE reply")
        return False

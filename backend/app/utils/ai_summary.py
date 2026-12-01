import hashlib
import json
import logging
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Tuple

import requests

from app.config import GEMINI_API_KEY, GEMINI_MODEL

logger = logging.getLogger(__name__)

GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
GEMINI_TIMEOUT_SECONDS = 15
CACHE_TTL_SECONDS = 300  # 5 minutes

# Simple in-memory cache: key -> (expires_at, result_dict)
_SUMMARY_CACHE: Dict[str, Tuple[float, Dict[str, Any]]] = {}


def _cache_key(metrics: Dict[str, Any]) -> str:
    canonical = json.dumps(metrics, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def clear_summary_cache() -> None:
    """Clear the in-memory AI summary cache (useful for testing)."""
    _SUMMARY_CACHE.clear()


def _format_scope(metrics: Dict[str, Any]) -> str:
    year = metrics.get("year_filter", "all")
    term = metrics.get("term_filter", "all")
    jtype = metrics.get("job_type_filter", "all")

    parts = []
    if year != "all":
        parts.append(f"Academic Year {year}")
    if term != "all":
        parts.append(f"Term {term}")
    if jtype != "all":
        parts.append(f"{str(jtype).capitalize()} roles")
    return ", ".join(parts) if parts else "all academic years and job types"


def _build_fallback_summary(metrics: Dict[str, Any]) -> Dict[str, Any]:
    """Deterministic, 100% data-grounded summary used when Gemini is unavailable or rate-limited."""
    scope = _format_scope(metrics)
    jobs_count = int(metrics.get("active_jobs_count", 0))
    apps_count = int(metrics.get("total_applicants", 0))
    approved = int(metrics.get("approved_placements", 0))
    budget = float(metrics.get("total_budget", 0))
    rate = round((approved / apps_count) * 100) if apps_count > 0 else 0

    overview = (
        f"Across {scope}, PSU Phuket recorded {jobs_count} active part-time listings "
        f"with {apps_count} student applications and {approved} approved placements ({rate}% approval rate). "
        f"Total allocated student compensation stands at ฿{budget:,.0f}."
    )

    highlights: List[str] = []

    # 1. Faculty Participation
    faculties = metrics.get("faculty_breakdown") or []
    ranked = sorted(faculties, key=lambda f: int(f.get("count", 0)), reverse=True)
    if ranked and int(ranked[0].get("count", 0)) > 0:
        top_fac = ranked[0]
        low_fac = ranked[-1]
        if top_fac.get("name") != low_fac.get("name"):
            highlights.append(
                f"Faculty Participation: {top_fac.get('name')} leads with {top_fac.get('count')} "
                f"applications, while {low_fac.get('name')} has the lowest share ({low_fac.get('count')})."
            )
        else:
            highlights.append(
                f"Faculty Participation: {top_fac.get('name')} accounts for {top_fac.get('count')} applications."
            )
    else:
        highlights.append(
            "Faculty Participation: No faculty-level student applications are recorded in the current filter."
        )

    # 2. Job Distribution
    dist = metrics.get("job_distribution") or []
    if len(dist) >= 2 and jobs_count > 0:
        internal = dist[0]
        external = dist[1]
        highlights.append(
            f"Job Mix: Listings comprise {internal.get('percentage', 0)}% Internal campus roles "
            f"({internal.get('value', 0)}) and {external.get('percentage', 0)}% External partner roles "
            f"({external.get('value', 0)})."
        )
    else:
        highlights.append(f"Job Mix: {jobs_count} active job listings are included in this view.")

    # 3. Placement & Budget Efficiency
    avg_per_job = (budget / jobs_count) if jobs_count > 0 else 0.0
    highlights.append(
        f"Placement & Budget: {approved} of {apps_count} applications were approved ({rate}% rate), "
        f"averaging ฿{avg_per_job:,.0f} allocated per listing."
    )

    return {
        "overview": overview,
        "highlights": highlights,
        "source": "fallback",
        "model": "deterministic",
        "cached": False,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


def generate_dashboard_ai_summary(metrics: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generate a concise, factual executive summary from anonymized dashboard aggregates.
    Uses Google Gemini Flash with a 5-minute TTL cache and graceful deterministic fallback.
    """
    key = _cache_key(metrics)
    now = time.time()
    cached_entry = _SUMMARY_CACHE.get(key)
    if cached_entry and cached_entry[0] > now:
        result = dict(cached_entry[1])
        result["cached"] = True
        return result

    if not GEMINI_API_KEY:
        logger.info("GEMINI_API_KEY not configured; returning deterministic dashboard summary.")
        fallback = _build_fallback_summary(metrics)
        _SUMMARY_CACHE[key] = (now + CACHE_TTL_SECONDS, fallback)
        return fallback

    scope = _format_scope(metrics)
    system_instruction = (
        "You are an analytics reporting assistant for Student Affairs at Prince of Songkla University, Phuket Campus. "
        "Write all output strictly in English. "
        "Summarize ONLY the anonymized aggregate numbers provided in JSON. "
        "Do NOT invent statistics, do NOT guess student schedules or external causes, and do NOT give generic advice. "
        "Return strict JSON with exactly two keys: "
        '"overview" (a concise 2-sentence executive overview mentioning the filter scope and key totals in Thai Baht ฿) '
        'and "highlights" (an array of exactly 3 short factual bullet strings starting with '
        '"Faculty Participation:", "Job Mix:", and "Placement & Budget:").'
    )

    user_prompt = (
        f"Filter scope: {scope}\n"
        f"Anonymized dashboard metrics JSON:\n{json.dumps(metrics, ensure_ascii=False)}"
    )

    url = f"{GEMINI_API_BASE}/{GEMINI_MODEL}:generateContent"
    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 400,
            "responseMimeType": "application/json",
        },
    }

    try:
        resp = requests.post(
            url,
            params={"key": GEMINI_API_KEY},
            json=payload,
            timeout=GEMINI_TIMEOUT_SECONDS,
        )
        if not (200 <= resp.status_code < 300):
            logger.warning("Gemini API returned %s: %s", resp.status_code, resp.text[:300])
            fallback = _build_fallback_summary(metrics)
            return fallback

        data = resp.json()
        raw_text = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
            .strip()
        )
        parsed = json.loads(raw_text)
        overview = str(parsed.get("overview", "")).strip()
        highlights = [str(h).strip() for h in (parsed.get("highlights") or []) if str(h).strip()][:3]

        if not overview or not highlights:
            logger.warning("Gemini returned incomplete JSON structure; using fallback.")
            return _build_fallback_summary(metrics)

        result = {
            "overview": overview,
            "highlights": highlights,
            "source": "gemini",
            "model": GEMINI_MODEL,
            "cached": False,
            "generated_at": datetime.now(timezone.utc).isoformat(),
        }
        _SUMMARY_CACHE[key] = (now + CACHE_TTL_SECONDS, result)
        return result
    except Exception:
        logger.exception("Gemini AI summary request failed; returning deterministic fallback.")
        return _build_fallback_summary(metrics)

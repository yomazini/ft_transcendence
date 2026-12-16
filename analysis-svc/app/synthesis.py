import logging
import re
from typing import Any

from .canvas import build_synthesis_prompt
from .config import settings
from .llm import LLMError, call_openrouter_json
from .ranking import rank_top_comments

logger = logging.getLogger("analysis-synthesis")

MIN_COMMENTS_FOR_REPORT = 3

FACTOR_KEYWORDS: dict[str, list[str]] = {
    "price": ["price", "prices", "pricing", "cost", "costs", "expensive", "cheap", "budget", "pay", "paid", "overpriced"],
    "support": ["support", "customer service", "help desk", "refund", "warranty", "respond", "response time"],
    "features": ["feature", "features", "tool", "tools", "import", "export", "api", "webhook", "integration"],
    "reliability": ["crash", "crashes", "bug", "bugs", "issue", "issues", "broken", "slow", "sync", "fails", "failed", "defect"],
    "privacy": ["privacy", "private", "security", "secure", "tracking", "telemetry", "transparency", "spyware"],
    "ux_design": ["dark mode", "ui", "ux", "design", "interface", "layout", "usability", "intuitive"],
}

FACTOR_PATTERNS: dict[str, re.Pattern[str]] = {
    factor: re.compile(r"\b(?:" + "|".join(re.escape(kw) for kw in kws) + r")\b", re.IGNORECASE)
    for factor, kws in FACTOR_KEYWORDS.items()
}

AI_UNAVAILABLE_NOTE = (
    "The AI service was unavailable, so this report was built from the sentiment "
    "scores only: no AI-written SWOT, strategy or feature ideas."
)


def synthesize_swot(sentiment_summary: dict, scored_comments: list[dict]) -> dict:
    sorted_by_score = sorted(scored_comments, key=lambda c: c["compound"])
    top_negative = sorted_by_score[:3]
    top_positive = sorted_by_score[-3:]

    strengths = []
    weaknesses = []
    opportunities = []
    threats = []

    for c in top_positive:
        if c["compound"] >= 0.05:
            tag = c.get("subjectivity_label", "opinion").upper()
            snippet = c["text"]
            strengths.append(f"[{tag}] \"{snippet}\" (sentiment: {c['compound']:.2f})")

    for c in top_negative:
        if c["compound"] <= -0.05:
            tag = c.get("subjectivity_label", "opinion").upper()
            snippet = c["text"]
            weaknesses.append(f"[{tag}] \"{snippet}\" (sentiment: {c['compound']:.2f})")

    if sentiment_summary["negative_ratio"] > 0.3:
        opportunities.append(
            "High negative sentiment indicates room to differentiate through better UX/support."
        )
    if sentiment_summary["neutral_ratio"] > 0.2:
        opportunities.append(
            "Significant neutral feedback suggests undecided users who could be converted."
        )
    opportunities.append(
        "Community engagement on Reddit indicates an active user base open to dialogue."
    )

    if sentiment_summary["negative_ratio"] > 0.2:
        threats.append(
            f"Negative sentiment at {sentiment_summary['negative_ratio']:.0%} — risk of churn."
        )

    return {
        "strengths": strengths or ["No strong positive signals detected."],
        "weaknesses": weaknesses or ["No major complaints detected."],
        "opportunities": opportunities,
        "threats": threats or ["No clear external threat detected in the comments."],
        "subjectivity_breakdown": {
            "avg_subjectivity": sentiment_summary.get("avg_subjectivity", 0.0),
            "fact_count": sentiment_summary.get("fact_count", 0),
            "opinion_count": sentiment_summary.get("opinion_count", 0),
        },
    }


def synthesize_blue_ocean(sentiment_summary: dict, scored_comments: list[dict]) -> dict:
    factors: dict[str, dict[str, float]] = {
        "price": {"importance": 0, "satisfaction": 0.0},
        "support": {"importance": 0, "satisfaction": 0.0},
        "features": {"importance": 0, "satisfaction": 0.0},
        "reliability": {"importance": 0, "satisfaction": 0.0},
        "privacy": {"importance": 0, "satisfaction": 0.0},
        "ux_design": {"importance": 0, "satisfaction": 0.0},
    }

    for comment in scored_comments:
        for factor, pattern in FACTOR_PATTERNS.items():
            if pattern.search(comment["text"]):
                factors[factor]["importance"] += 1
                factors[factor]["satisfaction"] += comment["compound"]

    for data in factors.values():
        count = data["importance"]
        if count > 0:
            data["satisfaction"] = round(data["satisfaction"] / count, 2)

    eliminate = []
    reduce = []
    raise_factors = []
    create = []

    for factor, data in factors.items():
        if data["importance"] > 0 and data["satisfaction"] < -0.2:
            raise_factors.append(
                f"Improve {factor} (satisfaction: {data['satisfaction']})"
            )
        elif data["importance"] == 0:
            create.append(f"Explore {factor} — not mentioned, potential white space")
        elif data["satisfaction"] > 0.5:
            reduce.append(f"Consider {factor} — already strong, reallocate resources")

    return {
        "factors": factors,
        "strategy": {
            "eliminate": eliminate or ["No factors identified for elimination."],
            "reduce": reduce or ["No over-served factors detected."],
            "raise": raise_factors or ["No under-served critical factors detected."],
            "create": create or ["All factors are being addressed."],
        },
    }


def generate_conclusion(sentiment_summary: dict, swot: dict) -> str:
    pos = sentiment_summary["positive_ratio"]
    neg = sentiment_summary["negative_ratio"]
    avg = sentiment_summary["avg_compound"]
    avg_subj = sentiment_summary.get("avg_subjectivity", 0.0)

    tone = "positive" if avg > 0.1 else "negative" if avg < -0.1 else "mixed"
    total = (
        sentiment_summary.get("positive_count", 0)
        + sentiment_summary.get("negative_count", 0)
        + sentiment_summary.get("neutral_count", 0)
    )

    first_strength = "N/A"
    if swot.get("strengths"):
        s0 = swot["strengths"][0]
        first_strength = s0.get("point", str(s0)) if isinstance(s0, dict) else str(s0)

    first_weakness = "N/A"
    if swot.get("weaknesses"):
        w0 = swot["weaknesses"][0]
        first_weakness = w0.get("point", str(w0)) if isinstance(w0, dict) else str(w0)

    return (
        f"Analysis of community feedback reveals a {tone} overall sentiment "
        f"(avg compound: {avg}, avg subjectivity: {avg_subj}). "
        f"{sentiment_summary.get('positive_count', 0)} out of {total} "
        f"comments were positive ({pos:.0%}), while {sentiment_summary.get('negative_count', 0)} "
        f"were negative ({neg:.0%}). "
        f"Key strengths include {first_strength}. "
        f"Primary concerns center around {first_weakness}."
    )


def _insufficient_report(comment_count: int) -> dict[str, Any]:
    message = (
        f"Not enough information: only {comment_count} comment(s) were available. "
        "A reliable SWOT and Blue Ocean report needs at least "
        f"{MIN_COMMENTS_FOR_REPORT} independent comments."
    )
    return {
        "swot": {
            "strengths": [],
            "weaknesses": [],
            "opportunities": [],
            "threats": [],
            "notes": message,
        },
        "blue_ocean": {
            "factors": {},
            "features": [],
            "weakest_suggestion": "",
            "strategy": {
                "eliminate": [],
                "reduce": [],
                "raise": [],
                "create": [],
            },
        },
        "conclusion": message,
    }


def _rule_based_report(
    sentiment_summary: dict,
    fallback_swot: dict,
    fallback_bo: dict,
) -> dict[str, Any]:
    conclusion = generate_conclusion(sentiment_summary, fallback_swot)
    return {
        "swot": {**fallback_swot, "notes": AI_UNAVAILABLE_NOTE},
        "blue_ocean": {
            "factors": fallback_bo["factors"],
            "strategy": fallback_bo["strategy"],
            "features": [],
            "weakest_suggestion": "",
        },
        "conclusion": f"{AI_UNAVAILABLE_NOTE} {conclusion}",
    }


def _grounded(items: Any, valid_ids: set[str]) -> Any:
    if not isinstance(items, list):
        return items
    kept: list[Any] = []
    seen: set[str] = set()
    for item in items:
        text = item.get("point") or item.get("action") or item.get("text") if isinstance(item, dict) else item
        key = str(text or "").strip().lower()
        if not key or key in seen:
            continue
        if isinstance(item, dict) and isinstance(item.get("cited_comment_ids"), list):
            cited = [c for c in item["cited_comment_ids"] if str(c) in valid_ids]
            if item["cited_comment_ids"] and not cited:
                logger.warning("Dropped a point whose citations do not exist: %s", key[:80])
                continue
            item = {**item, "cited_comment_ids": cited}
        seen.add(key)
        kept.append(item)
    return kept


async def synthesize_full_report(
    job: dict | None,
    sentiment_summary: dict,
    scored_comments: list[dict],
    allow_fallback: bool = False,
) -> dict[str, Any]:
    if len(scored_comments) < MIN_COMMENTS_FOR_REPORT:
        logger.warning("Not enough comments for a report: %d", len(scored_comments))
        return _insufficient_report(len(scored_comments))

    fallback_swot = synthesize_swot(sentiment_summary, scored_comments)
    fallback_bo = synthesize_blue_ocean(sentiment_summary, scored_comments)

    prompt = build_synthesis_prompt(job, scored_comments)
    try:
        llm_result = await call_openrouter_json(prompt, max_tokens=8000, temperature=0.3)
    except LLMError:
        if not allow_fallback:
            raise
        logger.warning("LLM failed on the last attempt, using the rule-based report")
        return _rule_based_report(sentiment_summary, fallback_swot, fallback_bo)

    if (
        isinstance(llm_result, dict)
        and "swot" in llm_result
        and "blue_ocean" in llm_result
    ):
        sent = len(rank_top_comments(scored_comments, top_k=settings.report_top_k)["top_overall"])
        valid_ids = {f"c{i}" for i in range(1, sent + 1)}
        swot_data = llm_result["swot"]
        if isinstance(swot_data, dict):
            for key in ("strengths", "weaknesses", "opportunities", "threats"):
                swot_data[key] = _grounded(swot_data.get(key, []), valid_ids)
        if isinstance(llm_result["blue_ocean"], dict):
            for key in ("eliminate", "reduce", "raise", "create"):
                if key in llm_result["blue_ocean"]:
                    llm_result["blue_ocean"][key] = _grounded(llm_result["blue_ocean"][key], valid_ids)
        notes = ""
        if isinstance(swot_data, dict):
            notes = swot_data.get("notes") or ""
            if notes:
                logger.warning("Flagged synthesis note for job: %s", notes)
            swot_data["subjectivity_breakdown"] = fallback_swot[
                "subjectivity_breakdown"
            ]

        bo_data = llm_result["blue_ocean"]
        features = llm_result.get("features", [])
        weakest = llm_result.get("weakest_suggestion", "")

        combined_bo = {
            "factors": fallback_bo["factors"],
            "strategy": (
                bo_data if isinstance(bo_data, dict) else fallback_bo["strategy"]
            ),
            "features": features,
            "weakest_suggestion": weakest,
        }

        has_swot = isinstance(swot_data, dict) and any(
            swot_data.get(key)
            for key in ("strengths", "weaknesses", "opportunities", "threats")
        )
        if notes and not has_swot:
            conclusion = notes
        else:
            conclusion = generate_conclusion(
                sentiment_summary,
                swot_data if isinstance(swot_data, dict) else fallback_swot,
            )
            if features and isinstance(features[0], dict):
                top_feat = features[0].get("name", "")
                if top_feat:
                    conclusion = (
                        f"{conclusion} Recommended top feature to build: {top_feat}."
                    )

        return {
            "swot": swot_data if isinstance(swot_data, dict) else fallback_swot,
            "blue_ocean": combined_bo,
            "conclusion": conclusion,
        }

    if allow_fallback:
        logger.warning("LLM report unusable on the last attempt, using the rule-based report")
        return _rule_based_report(sentiment_summary, fallback_swot, fallback_bo)
    logger.error("LLM synthesis returned an unusable report")
    raise LLMError("LLM returned an unusable report", 502)

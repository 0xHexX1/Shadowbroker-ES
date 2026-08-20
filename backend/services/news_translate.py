"""Server-side translation for news headlines (cached, concurrent, best-effort).

News arrives from dozens of RSS/GDELT sources, mostly in English, and
refreshes on a schedule. Rather than translating per browser request
(which would multiply outbound calls and defeat the live-data ETag
cache), headlines are translated once per fetch cycle and stored on the
item as ``title_translated``.

Design notes:
  * Opt-in via ``NEWS_TRANSLATE_TARGET`` (empty/``en`` = disabled), so the
    upstream English behavior is unchanged unless an operator asks for it.
  * Titles are de-duplicated before translating — clustered items repeat
    the same headline across the cluster and its nested articles.
  * Translation runs on a small thread pool. A fetch cycle handles ~100
    headlines; doing them sequentially against an 8s-timeout endpoint
    could stall the whole news refresh.
  * Every failure path returns the original text. Translation must never
    be able to break the news feed.
"""
from __future__ import annotations

import logging
import os
from concurrent.futures import ThreadPoolExecutor
from typing import Any

from services.telegram_translate import normalize_translate_target, translate_text

logger = logging.getLogger(__name__)

# Bounded so a burst of unique headlines cannot spawn unbounded threads.
_MAX_WORKERS = 8

# Safety valve: never issue more than this many translation calls in one
# cycle. Anything beyond keeps its original title.
_MAX_TITLES_PER_CYCLE = 400


def news_translate_target() -> str:
    """Target language for news headlines, or "" when disabled."""
    raw = str(os.environ.get("NEWS_TRANSLATE_TARGET", "")).strip().lower()
    if not raw or raw == "en":
        return ""
    return normalize_translate_target(raw)


def _translate_one(text: str, target: str) -> tuple[str, str]:
    try:
        translated, source_lang = translate_text(text, target)
        return translated, source_lang
    except Exception as exc:  # translate_text already guards, belt and braces
        logger.debug("News translation failed for one headline: %s", exc)
        return text, ""


def _build_translation_map(titles: list[str], target: str) -> dict[str, str]:
    """Translate unique titles concurrently. Returns {original: translated}."""
    if not titles:
        return {}

    mapping: dict[str, str] = {}
    with ThreadPoolExecutor(max_workers=_MAX_WORKERS) as pool:
        results = pool.map(lambda t: (t, _translate_one(t, target)), titles)
        for original, (translated, source_lang) in results:
            # Skip no-ops: already in the target language, or unchanged.
            if translated and translated != original and source_lang != target:
                mapping[original] = translated
    return mapping


def apply_news_translations(
    items: list[dict[str, Any]],
    target_lang: str | None = None,
) -> list[dict[str, Any]]:
    """Attach ``title_translated`` / ``translate_to`` to news items in place.

    Mutates and returns ``items``. Items whose headline is already in the
    target language (or that fail to translate) are left untouched, so the
    frontend can always fall back to ``title``.
    """
    target = normalize_translate_target(target_lang) if target_lang else news_translate_target()
    if not target or not items:
        return items

    # Collect unique headlines across items and their nested articles.
    unique: dict[str, None] = {}
    for item in items:
        for candidate in (item.get("title"), *(a.get("title") for a in item.get("articles") or [])):
            text = str(candidate or "").strip()
            if text:
                unique.setdefault(text, None)

    titles = list(unique)[:_MAX_TITLES_PER_CYCLE]
    mapping = _build_translation_map(titles, target)
    if not mapping:
        return items

    for item in items:
        title = str(item.get("title") or "").strip()
        if title in mapping:
            item["title_translated"] = mapping[title]
            item["translate_to"] = target
        for article in item.get("articles") or []:
            art_title = str(article.get("title") or "").strip()
            if art_title in mapping:
                article["title_translated"] = mapping[art_title]
                article["translate_to"] = target

    logger.info("News translation: %d/%d headlines translated to %s", len(mapping), len(titles), target)
    return items

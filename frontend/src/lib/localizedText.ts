/**
 * Display helpers for server-translated feed content.
 *
 * News headlines and Telegram OSINT posts are translated on the backend
 * (once per fetch cycle, not per request) and arrive with the original
 * text plus a `*_translated` field and a `translate_to` language tag.
 *
 * The UI must only show the translation when the reader's locale actually
 * matches what the backend translated into — otherwise a Spanish-language
 * deployment would show Spanish headlines to a reader who switched the UI
 * to French. When they don't match, the original text is shown.
 */

export interface TranslatableTitle {
  title?: string;
  title_translated?: string;
  translate_to?: string;
}

/** True when `translateTo` is the language the reader is currently using. */
export function matchesLocale(translateTo: string | undefined, locale: string): boolean {
  if (!translateTo) return false;
  const target = translateTo.trim().toLowerCase();
  const active = locale.trim().toLowerCase();
  if (!target || !active) return false;
  // Compare base language ("es" matches "es", "zh-CN" matches "zh-cn").
  return active === target || active.split('-')[0] === target.split('-')[0];
}

/**
 * The headline to render: the server translation when it exists and the
 * locale matches, otherwise the original.
 */
export function localizedTitle(item: TranslatableTitle | null | undefined, locale: string): string {
  if (!item) return '';
  const translated = (item.title_translated || '').trim();
  if (translated && matchesLocale(item.translate_to, locale)) {
    return translated;
  }
  return item.title || '';
}

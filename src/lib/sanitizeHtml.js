// Lightweight HTML sanitizer for user-submitted listing descriptions.
// Keeps formatting tags (b, i, u, font, span, div, p, br, lists, links) but
// strips anything that could execute scripts or inject event handlers.

const BLOCKED_PAIRS =
  /<\s*(script|style|iframe|object|embed|link|meta|base|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const BLOCKED_SINGLE = /<\s*(script|style|iframe|object|embed|link|meta|base|form)[^>]*\/?>/gi;

export function sanitizeHtml(input) {
  if (!input) return "";
  let html = String(input);

  html = html.replace(BLOCKED_PAIRS, "");
  html = html.replace(BLOCKED_SINGLE, "");

  // Remove inline event handlers (onclick, onerror, ...).
  html = html.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Remove dangerous URL attributes.
  html = html.replace(
    /\s(href|src|xlink:href)\s*=\s*("|')\s*(javascript|vbscript|data):[^"']*\2/gi,
    ' $1="#"'
  );
  html = html.replace(
    /\s(href|src|xlink:href)\s*=\s*(javascript|vbscript|data):[^\s>]+/gi,
    ' $1="#"'
  );

  // Remove action/srcdoc/style-injection style attributes via srcdoc etc.
  html = html.replace(
    /\s(srcdoc|formaction|action)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ""
  );

  return html.trim();
}

// Returns the plain-text version of an HTML string (for summaries/validation).
export function htmlToText(input) {
  if (!input) return "";
  return String(input)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

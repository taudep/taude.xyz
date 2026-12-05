// Brainflick rendering helpers: deck text -> safe HTML strings.
// Deck files come from arbitrary URLs, so every byte of deck text is escaped
// before any markup is added. Pure; loads in the browser and under Node.

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInline(escaped) {
  return escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\s][^*]*?)\*/g, "<em>$1</em>");
}

// Paragraphs, line breaks, **bold**, *italic*, `code`. Nothing else.
function inlineMarkdown(text) {
  return String(text || "")
    .trim()
    .split(/\n\s*\n/)
    .map((para) => {
      const html = para
        .split(/(`[^`\n]+`)/)
        .map((part) =>
          part.length > 2 && part.startsWith("`") && part.endsWith("`")
            ? `<code>${escapeHtml(part.slice(1, -1))}</code>`
            : formatInline(escapeHtml(part)),
        )
        .join("")
        .replace(/\n/g, "<br>");
      return `<p>${html}</p>`;
    })
    .join("");
}

const KEYWORDS = [
  // Go
  "break", "case", "chan", "const", "continue", "default", "defer", "else", "fallthrough", "for",
  "func", "go", "goto", "if", "import", "interface", "map", "package", "range", "return", "select",
  "struct", "switch", "type", "var", "nil", "true", "false", "make", "new", "len", "cap", "append",
  "close", "panic", "recover",
  // JS / Python extras
  "let", "function", "class", "async", "await", "yield", "try", "catch", "finally", "throw", "this",
  "null", "undefined", "def", "lambda", "None", "True", "False", "elif", "except", "raise", "pass",
  "while", "with", "from", "in", "is", "not", "and", "or",
];
const HASH_COMMENT_LANGS = new Set(["python", "py", "sh", "bash", "shell", "zsh", "yaml", "yml", "ruby", "rb", "toml", "r", "perl", "makefile"]);

function highlightCode(code, lang) {
  const hash = HASH_COMMENT_LANGS.has(String(lang || "").toLowerCase());
  const comment = hash ? "(?:\\/\\/|#)[^\\n]*" : "\\/\\/[^\\n]*";
  const re = new RegExp(
    `(${comment})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`[^\`]*\`)|\\b(${KEYWORDS.join("|")})\\b`,
    "g",
  );
  let out = "";
  let last = 0;
  for (const m of String(code).matchAll(re)) {
    out += escapeHtml(code.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : "k";
    out += `<span class="${cls}">${escapeHtml(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + escapeHtml(code.slice(last));
}

if (typeof module !== "undefined") module.exports = { escapeHtml, inlineMarkdown, highlightCode };

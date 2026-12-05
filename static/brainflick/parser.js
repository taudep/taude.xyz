// Brainflick deck parser: markdown deck text -> { cards, problems }.
// Format: each card is a `---` front-matter block followed by a body with
// `## Prompt`, optional `## Visual`, and `## Answer` sections. A top-level
// `---` line (outside fenced code) ends a body and opens the next card's
// front-matter. Pure function; loads in the browser and under Node.

function parseDeck(text) {
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = []; // { meta: string[] | null, body: string[] }
  let current = null;
  let mode = "body"; // "meta" while between an opening and closing ---
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (mode === "meta") {
      if (trimmed === "---") mode = "body";
      else current.meta.push(line);
      continue;
    }
    if (trimmed.startsWith("```")) inFence = !inFence;
    if (!inFence && trimmed === "---") {
      current = { meta: [], body: [] };
      blocks.push(current);
      mode = "meta";
      continue;
    }
    if (!current) {
      // Content before any front-matter: a card without front-matter.
      if (trimmed === "") continue;
      current = { meta: null, body: [] };
      blocks.push(current);
    }
    current.body.push(line);
  }

  const cards = [];
  const problems = [];
  blocks.forEach((block, i) => {
    const meta = parseMeta(block.meta || []);
    const id = meta.id || `card-${i + 1}`;
    const sections = parseSections(block.body);
    const prompt = (sections.prompt || "").trim();
    const split = splitAnswer(sections.answer || "");
    const answer = split.text;
    const missing = [];
    if (!prompt) missing.push("Prompt");
    if (!answer) missing.push("Answer");
    if (missing.length) {
      problems.push(`${id}: missing ${missing.join(" and ")}`);
      return;
    }
    const difficulty = Number(meta.difficulty);
    cards.push({
      id,
      deck: meta.deck || "",
      difficulty: meta.difficulty !== undefined && Number.isFinite(difficulty) ? difficulty : 1,
      prompt,
      visual: parseVisual(sections.visual || ""),
      answer,
      answerVisual: split.visual,
    });
  });

  if (cards.length === 0 && problems.length === 0) {
    problems.push("no cards found (each card needs a --- front-matter block, ## Prompt and ## Answer)");
  } else if (cards.length === 0) {
    problems.unshift("no valid cards in this deck");
  }
  return { cards, problems };
}

function parseMeta(metaLines) {
  const meta = {};
  for (const line of metaLines) {
    const m = line.match(/^\s*([A-Za-z_][\w-]*)\s*:\s*(.*?)\s*$/);
    if (m) meta[m[1].toLowerCase()] = m[2].replace(/^["']|["']$/g, "");
  }
  return meta;
}

function parseSections(bodyLines) {
  const sections = {};
  let name = null;
  let inFence = false;
  for (const line of bodyLines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) inFence = !inFence;
    const h = !inFence && line.match(/^##\s+(\S+)/);
    if (h) {
      name = h[1].toLowerCase();
      sections[name] = [];
      continue;
    }
    if (name) sections[name].push(line);
  }
  const out = {};
  for (const key of ["prompt", "visual", "answer"]) {
    if (sections[key]) out[key] = sections[key].join("\n");
  }
  return out;
}

function parseVisual(raw) {
  const lines = raw.split("\n");
  const start = lines.findIndex((l) => l.trim().startsWith("```"));
  if (start !== -1) {
    const lang = lines[start].trim().slice(3).trim();
    let end = lines.length;
    for (let i = start + 1; i < lines.length; i++) {
      if (lines[i].trim().startsWith("```")) { end = i; break; }
    }
    return { kind: "code", lang, code: lines.slice(start + 1, end).join("\n").replace(/\s+$/, "") };
  }
  const urls = lines.map((l) => l.trim()).filter(isImageLine);
  if (urls.length === 1) return { kind: "image", url: urls[0] };
  return null;
}

// An image is an http(s) URL, or a relative path ending in an image extension.
function isImageLine(line) {
  return /^https?:\/\/\S+$/.test(line) || /^[\w.\/-]+\.(svg|png|jpe?g|gif|webp)$/i.test(line);
}

// The Answer may carry one visual: the first fenced block, else the first image line.
function splitAnswer(raw) {
  const lines = raw.split("\n");
  const start = lines.findIndex((l) => l.trim().startsWith("```"));
  if (start !== -1) {
    let end = lines.length - 1;
    for (let i = start + 1; i < lines.length; i++) {
      if (lines[i].trim().startsWith("```")) { end = i; break; }
    }
    const block = lines.slice(start, end + 1).join("\n");
    const text = lines.slice(0, start).concat(lines.slice(end + 1)).join("\n").trim();
    return { text, visual: parseVisual(block) };
  }
  const img = lines.findIndex((l) => isImageLine(l.trim()));
  if (img !== -1) {
    const text = lines.filter((_, i) => i !== img).join("\n").trim();
    return { text, visual: { kind: "image", url: lines[img].trim() } };
  }
  return { text: raw.trim(), visual: null };
}

if (typeof module !== "undefined") module.exports = { parseDeck };

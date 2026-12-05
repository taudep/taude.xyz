// Brainflick app: deck list, deck loading, study session. Plain DOM, no framework.
(function () {
  "use strict";

  // ---------- storage: localStorage with an in-memory fallback ----------
  const memory = {};
  const store = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) return JSON.parse(raw);
      } catch (_) { /* private mode, disabled storage, or bad JSON */ }
      return key in memory ? memory[key] : fallback;
    },
    set(key, value) {
      memory[key] = value;
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* keep in memory */ }
    },
    remove(key) {
      delete memory[key];
      try { window.localStorage.removeItem(key); } catch (_) { /* ignore */ }
    },
  };

  const DECKS_KEY = "bf.decks.v1";
  const textKey = (key) => "bf.text." + key;
  const stateKey = (key) => "bf.state." + key;
  const hintKey = (key) => "bf.hint." + key;

  const $ = (sel) => document.querySelector(sel);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const loadedDecks = {}; // key -> { cards, problems } parsed from cached text
  const BF = (window.BF = {
    state: { decks: [], current: null },
  });

  function readDecks() {
    const decks = store.get(DECKS_KEY, []);
    return Array.isArray(decks) ? decks.filter((d) => d && typeof d.key === "string") : [];
  }
  function saveDecks() { store.set(DECKS_KEY, BF.state.decks); }

  function deckFromText(key) {
    if (loadedDecks[key]) return loadedDecks[key];
    const text = store.get(textKey(key), null);
    if (typeof text !== "string") return null;
    return (loadedDecks[key] = parseDeck(text));
  }

  function deckState(key) {
    const s = store.get(stateKey(key), null);
    const base = { index: 0, statuses: {}, orderIds: null, orderMode: "due", sessionStart: 0, finished: false };
    if (!s || typeof s !== "object") return base;
    return { ...base, ...s, statuses: s.statuses && typeof s.statuses === "object" ? s.statuses : {} };
  }

  // ---------- deck names, thumbs ----------
  function nameFromUrl(url) {
    try {
      const last = new URL(url, location.href).pathname.split("/").filter(Boolean).pop() || url;
      return decodeURIComponent(last).replace(/\.(md|markdown|txt)$/i, "");
    } catch (_) { return url; }
  }
  function deckName(source, cards) {
    const fromCards = cards.find((c) => c.deck);
    if (fromCards) return fromCards.deck;
    return source.kind === "url" ? nameFromUrl(source.url) : String(source.name || "deck").replace(/\.(md|markdown|txt)$/i, "");
  }
  const THUMBS = [
    ["#e0f2fe", "#0369a1"], ["#fef9c3", "#a16207"], ["#fce7f3", "#be185d"],
    ["#dcfce7", "#15803d"], ["#ede9fe", "#6d28d9"], ["#ffedd5", "#c2410c"],
  ];
  function thumbFor(name) {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    const [bg, fg] = THUMBS[h % THUMBS.length];
    const letters = name.replace(/[^A-Za-z0-9]/g, "");
    const label = letters ? letters[0].toUpperCase() + (letters[1] || "").toLowerCase() : "•";
    return { bg, fg, label };
  }

  // ---------- loading ----------
  class LoadError extends Error {
    constructor(message, hint) { super(message); this.hint = hint; }
  }

  async function fetchText(url) {
    let res;
    try {
      res = await fetch(url, { cache: "no-store" });
    } catch (_) {
      throw new LoadError(
        "Couldn't reach that URL.",
        "You may be offline, or the site blocks cross-origin requests. GitHub decks work best as raw links (raw.githubusercontent.com/…).",
      );
    }
    if (!res.ok) {
      throw new LoadError(
        `The server answered ${res.status} ${res.statusText || ""}`.trim() + ".",
        "Check the URL. Private repos don't work, so use a public raw link (raw.githubusercontent.com/…).",
      );
    }
    return res.text();
  }

  function keyFor(source) {
    return source.kind === "url" ? source.url : `${source.name}~${source.size}`;
  }

  // source: { kind: "url", url, name? } | { kind: "file", name, size?, text }
  async function addDeck(source) {
    let url = source.url;
    if (source.kind === "url") {
      url = new URL(source.url, location.href).href;
      source = { ...source, url };
    }
    const text = source.kind === "url" ? await fetchText(url) : source.text;
    const parsed = parseDeck(text);
    if (parsed.cards.length === 0) {
      throw new LoadError("No valid cards in that deck.", parsed.problems[0] || "Each card needs ## Prompt and ## Answer.");
    }
    const key = keyFor(source);
    const record = {
      key,
      kind: source.kind,
      name: deckName(source, parsed.cards),
      url: source.kind === "url" ? url : undefined,
      cards: parsed.cards.length,
      problems: parsed.problems.length,
      firstProblem: parsed.problems[0] || "",
      savedAt: Date.now(),
    };
    store.set(textKey(key), text);
    loadedDecks[key] = parsed;
    const existing = BF.state.decks.findIndex((d) => d.key === key);
    if (existing >= 0) BF.state.decks[existing] = record;
    else BF.state.decks.push(record);
    saveDecks();
    renderDecks();
    return parsed;
  }

  function removeDeck(key) {
    BF.state.decks = BF.state.decks.filter((d) => d.key !== key);
    saveDecks();
    store.remove(textKey(key));
    store.remove(stateKey(key));
    store.remove(hintKey(key));
    delete loadedDecks[key];
    renderDecks();
  }

  async function refreshAll() {
    const failures = [];
    for (const deck of BF.state.decks.filter((d) => d.kind === "url")) {
      try { await addDeck({ kind: "url", url: deck.url }); }
      catch (err) { failures.push(`${deck.name}: ${err.message}`); }
    }
    if (failures.length) showError("Some decks couldn't refresh. Their saved copies still work.", failures.join(" · "));
    else hideError();
  }

  // ---------- deck list ----------
  let editing = false;

  function showError(message, hint) {
    const box = $("#deck-error");
    box.replaceChildren(el("b", "", message));
    if (hint) box.append(el("span", "hint-line", hint));
    box.hidden = false;
  }
  function hideError() { $("#deck-error").hidden = true; }

  function deckSummary(deck) {
    const parsed = deckFromText(deck.key);
    const s = deckState(deck.key);
    if (!parsed) return { total: deck.cards, got: 0, due: 0 };
    return counts(parsed.cards, s.statuses);
  }

  function renderDecks() {
    const decks = BF.state.decks;
    const list = $("#deck-list");
    list.replaceChildren();
    let dueTotal = 0;
    for (const deck of decks) {
      const c = deckSummary(deck);
      dueTotal += c.due;
      const row = el("li", "deck-row" + (editing ? "" : " tappable"));
      row.dataset.key = deck.key;
      const t = thumbFor(deck.name);
      const thumb = el("div", "thumb", t.label);
      thumb.style.background = t.bg;
      thumb.style.color = t.fg;
      const main = el("div", "row-main");
      main.append(el("div", "row-name", deck.name));
      const status = c.got === c.total ? "all studied" : c.got + c.due === 0 ? "new" : `${c.got} got`;
      main.append(el("div", "row-meta", `${c.total} cards · ${status}`));
      if (deck.problems) {
        main.append(el("div", "row-note", `${deck.problems} card${deck.problems > 1 ? "s" : ""} skipped: ${deck.firstProblem}`));
      }
      row.append(thumb, main);
      if (editing) {
        const rm = el("button", "remove-btn", "Remove");
        rm.type = "button";
        rm.addEventListener("click", () => removeDeck(deck.key));
        row.append(rm);
      } else {
        row.append(el("span", "due-pill" + (c.due ? "" : " zero"), c.due ? `${c.due} due` : c.got === c.total ? "✓ done" : "new"));
        row.append(el("span", "chev", "›"));
        row.addEventListener("click", () => BF.openDeck(deck.key));
      }
      list.append(row);
    }
    $("#deck-list-panel").hidden = decks.length === 0;
    $("#list-actions").hidden = decks.length === 0;
    $("#deck-empty").hidden = decks.length !== 0;
    $("#btn-edit").textContent = editing ? "Done" : "Edit";
    $("#decks-sub").textContent = decks.length
      ? `${decks.length} deck${decks.length > 1 ? "s" : ""} · ${dueTotal} due`
      : "";
  }

  function showScreen(id) {
    for (const s of document.querySelectorAll(".screen")) s.hidden = s.id !== id;
    window.scrollTo(0, 0);
  }

  function showDecks() {
    BF.state.current = null;
    renderDecks();
    showScreen("screen-decks");
  }

  // ---------- study session: a feed of full-screen cards ----------
  let observer = null;
  let flipBusy = false;
  let markBusy = false;

  const feed = () => $("#feed");
  const slides = () => Array.from(feed().children);

  function persist() {
    const c = BF.state.current;
    if (!c) return;
    store.set(stateKey(c.key), {
      index: c.index,
      statuses: c.statuses,
      orderIds: c.order.map((card) => card.id),
      orderMode: c.orderMode,
      sessionStart: c.sessionStart,
      finished: c.finished,
    });
  }

  function rebuildOrder(cards, ids) {
    const byId = new Map(cards.map((card) => [card.id, card]));
    const order = ids.map((id) => byId.get(id)).filter(Boolean);
    const seen = new Set(order.map((card) => card.id));
    return order.concat(cards.filter((card) => !seen.has(card.id)));
  }

  function openDeck(key, params) {
    const deck = BF.state.decks.find((d) => d.key === key);
    if (!deck) return;
    const parsed = deckFromText(key);
    if (!parsed) {
      if (deck.kind === "url") runAdd({ kind: "url", url: deck.url }).then((p) => p && openDeck(key, params));
      else showError("This file deck's saved copy is gone.", "Add the file again with From file.");
      return;
    }
    const cards = parsed.cards;
    const s = deckState(key);
    const orderMode = s.orderMode === "deck" ? "deck" : "due";
    let order;
    let index;
    let sessionStart = s.sessionStart;
    if (s.finished || !Array.isArray(s.orderIds)) {
      order = orderMode === "deck" ? cards.slice() : orderForStudy(cards, s.statuses);
      index = 0;
      sessionStart = Date.now();
    } else {
      order = rebuildOrder(cards, s.orderIds);
      index = Math.min(Math.max(0, Number(s.index) || 0), order.length - 1);
    }
    let showAnswer = false;
    if (params) {
      const n = Number(params.get("card"));
      if (Number.isInteger(n) && n >= 1) index = Math.min(n, order.length) - 1;
      showAnswer = params.get("face") === "answer";
    }
    BF.state.current = {
      key, name: deck.name, url: deck.kind === "url" ? deck.url : null,
      cards, order, index, statuses: s.statuses, orderMode, sessionStart, finished: false,
    };
    flipBusy = markBusy = false;
    persist();
    showScreen("screen-study");
    renderFeed(index);
    if (showAnswer) slides()[index].querySelector(".flipper").classList.add("flipped");
  }

  // Code block or image. Relative image paths resolve against the deck's URL.
  function renderVisual(visual, baseUrl) {
    if (!visual) return null;
    if (visual.kind === "code") {
      const pre = el("pre", "code");
      pre.innerHTML = highlightCode(visual.code, visual.lang);
      return pre;
    }
    const missing = () => el("div", "visual-missing", "image unavailable");
    let src = null;
    try {
      if (/^https?:\/\//i.test(visual.url)) src = visual.url;
      else if (baseUrl) src = new URL(visual.url, baseUrl).href;
    } catch (_) { src = null; }
    if (!src) return missing();
    const img = el("img", "visual-img");
    img.alt = "";
    img.addEventListener("error", () => img.replaceWith(missing()));
    img.src = src;
    return img;
  }

  function buildCardSlide(card, i) {
    const c = BF.state.current;
    const slide = $("#tpl-card").content.firstElementChild.cloneNode(true);
    slide.dataset.index = i;
    slide.querySelector(".prompt-text").innerHTML = inlineMarkdown(card.prompt);
    const pv = renderVisual(card.visual, c.url);
    if (pv) slide.querySelector(".prompt-visual").append(pv);
    slide.querySelector(".answer-recap").innerHTML = inlineMarkdown(card.prompt);
    slide.querySelector(".answer-text").innerHTML = inlineMarkdown(card.answer);
    const av = renderVisual(card.answerVisual, c.url);
    if (av) slide.querySelector(".answer-visual").append(av);
    slide.querySelector(".hint").hidden = i !== 0 || !!store.get(hintKey(c.key), false);
    return slide;
  }

  function renderFeed(index) {
    const c = BF.state.current;
    if (observer) observer.disconnect();
    const f = feed();
    f.replaceChildren(...c.order.map(buildCardSlide));
    const session = $("#tpl-session").content.firstElementChild.cloneNode(true);
    session.dataset.index = c.order.length;
    f.append(session);
    c.index = index;
    renderHeader();
    jumpTo(index);
    observer = new IntersectionObserver(onSlidesSeen, { root: f, threshold: 0.6 });
    slides().forEach((s) => observer.observe(s));
  }

  function jumpTo(i) {
    const target = slides()[i];
    if (target) feed().scrollTop = target.offsetTop;
  }
  function glideTo(i) {
    const target = slides()[i];
    if (target) feed().scrollTo({ top: target.offsetTop, behavior: "smooth" });
  }

  // Track the slide in view: it becomes the current card (or the session card).
  function onSlidesSeen(entries) {
    const c = BF.state.current;
    if (!c) return;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const i = Number(entry.target.dataset.index);
      if (i === c.order.length) {
        renderSession();
        continue;
      }
      if (i !== c.index) {
        resetFace(c.index);
        c.index = i;
        persist();
        renderHeader();
      }
    }
  }

  function resetFace(i) {
    const slide = slides()[i];
    const flipper = slide && slide.querySelector(".flipper");
    if (!flipper || !flipper.classList.contains("flipped")) return;
    flipper.classList.add("instant");
    flipper.classList.remove("flipped");
    void flipper.offsetHeight; // apply without animating
    flipper.classList.remove("instant");
  }

  function renderHeader() {
    const c = BF.state.current;
    const n = c.order.length;
    $("#study-deck").textContent = c.name;
    $("#btn-order").textContent = c.orderMode === "due" ? "due first" : "deck order";
    $("#study-pos").textContent = `${c.index + 1} / ${n}`;
    const due = counts(c.cards, c.statuses).due;
    const chip = $("#study-due");
    chip.textContent = `${due} due`;
    chip.className = "due-pill" + (due ? "" : " zero");
    $("#study-progress").style.width = `${((c.index + 1) / n) * 100}%`;
  }

  function faceOf(i) {
    const slide = slides()[i];
    const flipper = slide && slide.querySelector(".flipper");
    return flipper && flipper.classList.contains("flipped") ? "answer" : "prompt";
  }

  function flip(i) {
    const c = BF.state.current;
    if (!c || flipBusy) return;
    if (typeof i !== "number") i = c.index;
    const flipper = slides()[i] && slides()[i].querySelector(".flipper");
    if (!flipper) return;
    flipBusy = true;
    setTimeout(() => { flipBusy = false; }, 450);
    const toAnswer = !flipper.classList.contains("flipped");
    flipper.classList.toggle("flipped", toAnswer);
    if (toAnswer) {
      if (!store.get(hintKey(c.key), false)) {
        store.set(hintKey(c.key), true);
        for (const h of feed().querySelectorAll(".hint")) h.hidden = true;
      }
      const id = c.order[i].id;
      if (!c.statuses[id]) {
        c.statuses = markStatus(c, id, "seen").statuses;
        persist();
        renderHeader();
      }
    }
  }

  const next = () => { const c = BF.state.current; if (c) glideTo(Math.min(c.index + 1, c.order.length)); };
  const prev = () => { const c = BF.state.current; if (c) glideTo(Math.max(c.index - 1, 0)); };

  function mark(status, i) {
    const c = BF.state.current;
    if (!c || markBusy) return;
    if (typeof i !== "number") i = c.index;
    markBusy = true;
    c.statuses = markStatus(c, c.order[i].id, status).statuses;
    persist();
    renderHeader();
    setTimeout(() => {
      if (BF.state.current !== c) { markBusy = false; return; }
      const done = isSessionComplete(c.order, c.statuses, c.sessionStart);
      if (done) { c.finished = true; persist(); }
      glideTo(done ? c.order.length : i + 1);
      setTimeout(() => { markBusy = false; }, 600);
    }, 250);
  }

  function renderSession() {
    const c = BF.state.current;
    const slide = slides()[c.order.length];
    if (!c || !slide) return;
    const s = sessionSummary(c.cards, c.order, c.statuses, c.sessionStart);
    const q = (sel) => slide.querySelector(sel);
    q(".done-badge").textContent = s.complete ? "✓" : "↑";
    q(".done-title").textContent = s.complete ? "Deck complete" : "End of the deck";
    q(".done-sub").textContent = s.complete
      ? `You flicked all ${c.order.length} card${c.order.length === 1 ? "" : "s"}.`
      : `${s.unmarked} card${s.unmarked === 1 ? "" : "s"} still unmarked.`;
    q(".stat-got").textContent = s.got;
    q(".stat-review").textContent = s.due;
    q(".stat-score").textContent = `${s.score}%`;
    const primary = q(".session-primary");
    if (!s.complete) {
      primary.textContent = "Back to top";
      primary.dataset.action = "top";
    } else {
      primary.textContent = s.due ? `Review the ${s.due} again` : "Study the deck again";
      primary.dataset.action = "review";
    }
  }

  function reviewAgain() {
    const c = BF.state.current;
    if (!c) return;
    const again = reviewOrder(c.cards, c.statuses);
    c.order = again.length ? again : c.orderMode === "deck" ? c.cards.slice() : orderForStudy(c.cards, c.statuses);
    c.sessionStart = Date.now();
    c.finished = false;
    persist();
    renderFeed(0);
  }

  function toggleOrder() {
    const c = BF.state.current;
    if (!c) return;
    const currentId = c.order[c.index].id;
    c.orderMode = c.orderMode === "due" ? "deck" : "due";
    c.order = c.orderMode === "deck" ? c.cards.slice() : orderForStudy(c.cards, c.statuses);
    const i = Math.max(0, c.order.findIndex((card) => card.id === currentId));
    persist();
    renderFeed(i);
  }

  function leaveStudy() {
    if (observer) observer.disconnect();
    persist();
    showDecks();
  }

  function wireStudy() {
    feed().addEventListener("click", (e) => {
      const c = BF.state.current;
      if (!c) return;
      const slide = e.target.closest(".slide");
      const i = slide ? Number(slide.dataset.index) : c.index;
      const action = e.target.closest("[data-action]");
      if (action) {
        const a = action.dataset.action;
        if (a === "got") mark("got", i);
        else if (a === "didnt") mark("didn't", i);
        else if (a === "review") reviewAgain();
        else if (a === "top") glideTo(0);
        else if (a === "back") leaveStudy();
        return;
      }
      if (e.target.closest(".face") && i < c.order.length) flip(i);
    });
    $("#btn-order").addEventListener("click", toggleOrder);
    $("#btn-back").addEventListener("click", leaveStudy);

    document.addEventListener("keydown", (e) => {
      if ($("#screen-study").hidden || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest && e.target.closest("input, textarea")) return;
      const c = BF.state.current;
      const onCard = c && c.index < c.order.length;
      const keys = {
        ArrowLeft: flip, ArrowRight: flip, " ": flip,
        ArrowDown: next, j: next, ArrowUp: prev, k: prev,
        Escape: leaveStudy,
      };
      if (onCard && faceOf(c.index) === "answer") {
        Object.assign(keys, { g: () => mark("got"), d: () => mark("didn't") });
      }
      const fn = keys[e.key];
      if (fn) { e.preventDefault(); fn(); }
    });
  }

  // ---------- wiring ----------
  async function runAdd(source) {
    hideError();
    try {
      return await addDeck(source);
    } catch (err) {
      showError(err.message || "Couldn't load that deck.", err.hint);
      return null;
    }
  }

  function wireDeckList() {
    const form = $("#add-url-form");
    const input = $("#add-url-input");
    $("#btn-from-url").addEventListener("click", () => {
      form.hidden = !form.hidden;
      if (!form.hidden) input.focus();
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const url = input.value.trim();
      if (!url) return;
      const ok = await runAdd({ kind: "url", url });
      if (ok) { input.value = ""; form.hidden = true; }
    });
    const fileInput = $("#file-input");
    $("#btn-from-file").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = "";
      if (!file) return;
      let text;
      try { text = await file.text(); }
      catch (_) { showError("Couldn't read that file.", "Pick a markdown (.md) deck file."); return; }
      await runAdd({ kind: "file", name: file.name, size: file.size, text });
    });
    $("#btn-starter").addEventListener("click", () => runAdd({ kind: "url", url: "decks/go.md" }));
    $("#btn-refresh").addEventListener("click", refreshAll);
    $("#btn-edit").addEventListener("click", () => { editing = !editing; renderDecks(); });
  }

  async function start() {
    BF.state.decks = readDecks();
    wireDeckList();
    wireStudy();
    showDecks();
    const params = new URLSearchParams(location.search);
    const deckUrl = params.get("deck");
    if (deckUrl) {
      const parsed = await runAdd({ kind: "url", url: deckUrl });
      if (parsed) BF.openDeck(new URL(deckUrl, location.href).href, params);
    }
  }

  Object.assign(BF, { addDeck, removeDeck, openDeck, showDecks, flip, next, prev, mark, store });
  start();
})();

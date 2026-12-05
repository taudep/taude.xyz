// Brainflick study logic: ordering, marking, counts. Pure, no DOM.
// Status values: "seen" | "got" | "didn't".

const GROUP = { "didn't": 0, seen: 1, got: 3 }; // unmarked = 2

function statusOf(statuses, id) {
  const s = statuses && statuses[id];
  return s ? s.status : undefined;
}

// Due cards first: didn't, then seen, then unmarked, then got. Stable within groups.
function orderForStudy(cards, statuses) {
  return cards
    .map((card, i) => ({ card, i, g: GROUP[statusOf(statuses, card.id)] ?? 2 }))
    .sort((x, y) => x.g - y.g || x.i - y.i)
    .map((x) => x.card);
}

function markStatus(state, cardId, status, now = Date.now) {
  return {
    ...state,
    statuses: { ...state.statuses, [cardId]: { status, at: now() } },
  };
}

function counts(cards, statuses) {
  let got = 0;
  let due = 0;
  for (const card of cards) {
    const s = statusOf(statuses, card.id);
    if (s === "got") got++;
    else if (s === "didn't" || s === "seen") due++;
  }
  return { total: cards.length, got, due };
}

function step(order, index, delta) {
  const n = order.length;
  if (n === 0) return 0;
  return (((index + delta) % n) + n) % n;
}

// A session is complete once every card in its order was marked got/didn't at or after `since`.
function isSessionComplete(order, statuses, since) {
  if (order.length === 0) return false;
  return order.every((card) => {
    const s = statuses && statuses[card.id];
    return !!s && (s.status === "got" || s.status === "didn't") && s.at >= since;
  });
}

// "Review again": didn't cards, then seen cards, each in deck order.
function reviewOrder(cards, statuses) {
  const pick = (status) => cards.filter((c) => statusOf(statuses, c.id) === status);
  return [...pick("didn't"), ...pick("seen")];
}

// Session card numbers: deck-wide got/due/score, plus what is left in this session.
function sessionSummary(cards, order, statuses, since) {
  const k = counts(cards, statuses);
  const markedNow = (card) => {
    const s = statuses && statuses[card.id];
    return !!s && (s.status === "got" || s.status === "didn't") && s.at >= since;
  };
  return {
    complete: isSessionComplete(order, statuses, since),
    unmarked: order.filter((card) => !markedNow(card)).length,
    got: k.got,
    due: k.due,
    total: k.total,
    score: k.total ? Math.round((k.got / k.total) * 100) : 0,
  };
}

if (typeof module !== "undefined") {
  module.exports = { orderForStudy, markStatus, counts, step, isSessionComplete, reviewOrder, sessionSummary };
}

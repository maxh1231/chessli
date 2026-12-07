// Game-over card: when a game you are playing ends, a card over the board says
// who won and how, with the end-of-game buttons (Analysis board, New opponent,
// Rematch). Close it with its × button or Escape to look at the final position.
//
// Everything comes from lichess's own end-of-game DOM:
// - the result ("1-0", "0-1", "½-½") in the move list's `.result-wrap .result`;
// - the status line ("White resigned • Black is victorious") next to it, whose
//   first part is the reason;
// - the buttons in `.rcontrols .follow-up`. The card's links copy their URLs,
//   and its Rematch button clicks lichess's own, so offers and cancellations
//   behave exactly as in the panel. Tournament, swiss and simul games get
//   lichess's link back to the event; every other game gets New opponent, and
//   where lichess's panel has none, it links to lichess's own
//   `/?hook_like=<gameId>`.
(() => {
  const CARD = "chessli-gameover";

  // lichess's English reason texts, reworded to follow "White won" / "Draw".
  // Any other text (another language, a variant ending) is shown as lichess
  // wrote it.
  const REASONS = [
    [/^Checkmate$/, "by checkmate"],
    [/ resigned$/, "by resignation"],
    [/ ran out of time$|^Time out$/, "on time"],
    [/ left the game$/, "by abandonment"],
    [/ didn't move$/, "by not moving"],
    [/^Stalemate$/, "by stalemate"],
    [/^Insufficient material$/, "by insufficient material"],
    [/^Threefold repetition$/, "by threefold repetition"],
    [/^Fifty moves without progress$/, "by the fifty-move rule"],
  ];

  const TITLES = { "1-0": "White won", "0-1": "Black won", "½-½": "Draw" };

  let sawLiveGame = false;
  let closed = false;
  let card = null;
  let queued = false;

  function outcome() {
    const wrap = document.querySelector(".result-wrap");
    const result = wrap?.querySelector(".result")?.textContent.trim() ?? "";
    const status = wrap?.querySelector(".status")?.textContent.trim() ?? "";
    const reason = status.split("•")[0].trim();
    const title = TITLES[result] ?? reason;
    if (!title) return null;
    const match = REASONS.find(([pattern]) => pattern.test(reason));
    let detail = match ? match[1] : reason;
    // "White ran out of time • Draw": the opponent could not have won, so
    // "Draw on time" would mislead; keep lichess's words.
    if (title === "Draw" && /ran out of time/.test(reason)) detail = reason;
    if (detail === title || /^Draw$/.test(reason)) detail = "";
    return { title, detail };
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function close() {
    closed = true;
    card?.remove();
    card = null;
  }

  function build(result) {
    card = el("div", CARD);
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-label", result.title);

    const shut = el("button", `${CARD}__close`, "×");
    shut.type = "button";
    shut.title = "Close";
    shut.setAttribute("aria-label", "Close");
    shut.addEventListener("click", close);

    card.append(
      shut,
      el("p", `${CARD}__title`, result.title),
      el("p", `${CARD}__detail`, result.detail),
      el("div", `${CARD}__actions`),
    );
    return card;
  }

  // lichess's own "same game setup, new opponent" URL; the lobby if the address
  // is not a game's. Game addresses are `/game/<id>` or `/<id>`; a player's can
  // carry four extra secret characters after the ID, which must not go into the
  // link.
  function newOpponentFallback() {
    const id = location.pathname.match(/^\/(?:game\/)?(\w{8})(?:\w{4})?(?:\/|$)/)?.[1];
    const link = el("a", "", "New opponent");
    link.href = id ? `/?hook_like=${id}` : "/";
    return link;
  }

  // Mirrors the panel's buttons into the card: labels, links and the rematch
  // state (offer sent, offer received) follow lichess's own as they change.
  function syncActions(followUp) {
    const actions = card.querySelector(`.${CARD}__actions`);
    const links = [...followUp.querySelectorAll(":scope > a.fbt")];
    const offered = links.find((a) => /hook_like|#pool/.test(a.getAttribute("href") ?? ""));
    const event = links.find((a) => /^\/(?:tournament|swiss|simul)\//.test(a.getAttribute("href") ?? ""));
    // Aborted games have no analysis link, so New opponent can be the last one.
    const analysis = links.filter((a) => a !== offered && a !== event).at(-1);
    const newOpponent = offered ?? (event ? null : newOpponentFallback());
    const rematch = followUp.querySelector(":scope > .rematch");

    const wanted = [];
    if (analysis) wanted.push(["analysis", analysis]);
    if (event) wanted.push(["event", event]);
    if (newOpponent) wanted.push(["new", newOpponent]);
    if (rematch) wanted.push(["rematch", rematch]);

    const key = wanted.map(([name, source]) => `${name}:${source.textContent}:${source.className}:${source.getAttribute("href")}`).join("|");
    if (actions.dataset.key === key) return;
    actions.dataset.key = key;
    actions.replaceChildren();

    for (const [name, source] of wanted) {
      const label = source.textContent.trim() || source.title;
      if (source.tagName === "A") {
        const link = el("a", `${CARD}__${name}`, label);
        link.href = source.href;
        actions.append(link);
      } else {
        const button = el("button", `${CARD}__${name}`, label);
        button.type = "button";
        button.disabled = source.disabled || source.classList.contains("disabled");
        button.classList.toggle("is-sent", source.classList.contains("me"));
        button.classList.toggle("is-offered", source.classList.contains("glowing"));
        button.addEventListener("click", () => source.click());
        actions.append(button);
      }
    }
    actions.classList.toggle(`${CARD}__actions--pair`, Boolean(rematch));
  }

  function update() {
    queued = false;
    // Only players see the in-game buttons; reloading a finished game never
    // shows them, so the card appears only when a game ends while you watch.
    if (document.querySelector(".rcontrols .ricons .resign, .rcontrols .ricons .abort")) sawLiveGame = true;
    const followUp = document.querySelector(".rcontrols .follow-up");
    if (!followUp) {
      card?.remove();
      card = null;
      return;
    }
    if (!sawLiveGame || closed) return;
    const board = document.querySelector(".round__app__board");
    const result = outcome();
    if (!board || !result) return;
    if (!card || !card.isConnected) board.append(card ?? build(result));
    syncActions(followUp);
  }

  const main = document.querySelector("main.round");
  if (!main) return;

  new MutationObserver(() => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "disabled", "href"] });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && card) close();
  });

  update();
})();

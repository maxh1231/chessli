// Picks the cursor for whatever is under the mouse on a lichess (chessground) board.
(() => {
  const ATTR = "data-chessli-cursor";

  const contains = (rect, x, y) =>
    x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom;

  const under = (board, selector, x, y) =>
    [...board.querySelectorAll(selector)].filter(
      (el) => el.style.visibility !== "hidden" && contains(el.getBoundingClientRect(), x, y),
    );

  // chessground does not expose which side may move, so infer it from the page.
  function isOwnPiece(wrap, piece) {
    // Analysis and board editor: you move both sides.
    if (wrap.closest("main.analyse, #board-editor")) return true;
    // Games: only players have the in-game controls; spectators move nothing.
    const game = wrap.closest(".round__app");
    if (game && !game.parentElement.querySelector(".rcontrols .ricons")) return false;
    // Otherwise your side is the one at the bottom of the board.
    const bottom = wrap.classList.contains("orientation-black") ? "black" : "white";
    return piece.classList.contains(bottom);
  }

  function cursorAt(wrap, board, x, y) {
    if (under(board, "square.move-dest, square.premove-dest", x, y).length) return "pointer";
    const pieces = under(board, "piece:not(.fading)", x, y);
    return pieces.some((piece) => isOwnPiece(wrap, piece)) ? "grab" : null;
  }

  function update(target, x, y) {
    const board = target instanceof Element && target.closest("cg-board");
    const wrap = board && board.closest(".cg-wrap.manipulable");
    if (!wrap) return;
    const cursor = cursorAt(wrap, board, x, y);
    if (cursor === board.getAttribute(ATTR)) return;
    if (cursor) board.setAttribute(ATTR, cursor);
    else board.removeAttribute(ATTR);
  }

  function onMouse({ target, clientX, clientY }) {
    update(target, clientX, clientY);
  }

  // A click or drop changes the board under a still mouse; look again once
  // chessground has redrawn.
  function onRelease({ clientX, clientY }) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        update(document.elementFromPoint(clientX, clientY), clientX, clientY),
      ),
    );
  }

  document.addEventListener("mousemove", onMouse, { capture: true, passive: true });
  document.addEventListener("mouseup", onRelease, { capture: true, passive: true });
})();

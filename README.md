# Chessli

A Firefox (later Chrome) extension that re-lays out and restyles lichess.org with a Chess.com-influenced UI.

## Load it in Firefox

Requires Firefox 140 or newer. There is no build step.

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and pick `manifest.json` from this folder.
3. Open or reload a lichess.org page.

The add-on is removed when Firefox restarts. After editing files, click **Reload** on the same page, then reload the lichess tab.

Optional lint: `npx web-ext lint`

## What it changes

- Board cursors: an open hand over your pieces, a closed hand while dragging, and a pointer over squares the selected piece can move to. In games and puzzles "your pieces" are the side at the bottom of the board, so this is reversed if you flip the board.
- Compact game clocks: about half the old size, steady-width digits, right-aligned (desktop layout only).
- Normal-case, bolder labels: no ALL-CAPS nav, buttons or action links.
- Button shape: filled buttons look slightly raised and sink when pressed; lichess's colours are kept.
- Gameplay screen (playing, live spectating and TV games):
  - On wide screens each player has a bar beside the board: your opponent above it and you below it, with the name and captured pieces on the left and the clock on the right, level with the name. The board is 3rem smaller so both bars fit on screen.
  - Everything else sits in one panel to the right of the board: the game info at the top, then the moves, the chat, the game buttons (abort / draw / resign, larger) and, at the bottom, the move-navigation row. The moves and the chat share the panel's height (moves get a bit more room). The game info hides its duplicate player list and end-of-game result. TV keeps its channel list in a column of its own.
  - End of game: Analysis board is the large button at the top, lightly tinted with lichess's blue; New opponent (left) and Rematch (right) sit side by side below it. When lichess offers no New opponent (games against the computer or a friend), Rematch is full width.
  - Game-over card: when a game you are playing ends, a card over the board says who won ("White won", "Black won" or "Draw") and how ("by checkmate", "on time", "by resignation"…), with the same three buttons. Tournament, swiss and simul games get lichess's link back to the event instead of New opponent; every other game gets New opponent, and where lichess's panel offers none, it links to lichess's own "new opponent, same game setup" address. Close it with × or Escape to see the final position. The wording comes from lichess's own result and status line; texts it does not recognise (other languages, variant endings) are shown as lichess wrote them. It appears only when the game ends while you are on the page, not when you reopen a finished game, and not for spectators.
  - Narrower screens keep lichess's own arrangement but get the taller move panel, with the navigation row and buttons below the moves and the same end-of-game buttons. Phones in portrait, and screens under 500px tall, are unchanged. Wide screens under 600px tall keep the game info and chat in a separate column. Zen mode and streamer mode are unchanged.

The cursor rules live in `content.css` and `content.js`, the game-over card in `scripts/game-over.js` and `styles/game-over.css`; the other styles are in `styles/`, one file per change.

## Reviewing a build

Each build has before/after screenshots in `docs/review/<build>/` (`*-before.png` / `*-after.png`).
"Before" is plain lichess; "after" includes every build up to that one.
Cursor changes don't show in screenshots: hover over the pieces in a game to see them.

To try a build without installing anything by hand, `npx web-ext run --start-url https://lichess.org` opens a fresh Firefox window with the add-on loaded and reloads it when files change.

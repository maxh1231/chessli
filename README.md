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
  - On wide screens the board moves to the left edge, and the game-info banner and chat move from the left column to a column on the right.
  - The game panel fills the board's height. The move list becomes a tall panel, and all its buttons sit below it, larger: move navigation, then abort / draw / resign. Your own name and clock stay at the board's bottom edge.
  - Narrower screens keep lichess's own arrangement but get the taller panel. Phones in portrait, and screens under 500px tall, are unchanged.

The cursor rules live in `content.css` and `content.js`; the other styles are in `styles/`, one file per change.

## Reviewing a build

Each build has before/after screenshots in `docs/review/<build>/` (`*-before.png` / `*-after.png`).
"Before" is plain lichess; "after" includes every build up to that one.
Cursor changes don't show in screenshots: hover over the pieces in a game to see them.

To try a build without installing anything by hand, `npx web-ext run --start-url https://lichess.org` opens a fresh Firefox window with the add-on loaded and reloads it when files change.

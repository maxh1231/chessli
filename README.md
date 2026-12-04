# Chessli

A Firefox (later Chrome) extension that re-lays out and restyles lichess.org with a Chess.com-influenced UI.

## Load it in Firefox

Requires Firefox 121 or newer. There is no build step.

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and pick `manifest.json` from this folder.
3. Open or reload a lichess.org page.

The add-on is removed when Firefox restarts. After editing files, click **Reload** on the same page, then reload the lichess tab.

Optional lint: `npx web-ext lint`

## What it changes

- Board cursors: an open hand over your pieces, a closed hand while dragging, and a pointer over squares the selected piece can move to. In games and puzzles "your pieces" are the side at the bottom of the board, so this is reversed if you flip the board.

// input.js — mouse clicks and keyboard, translated into game actions.
// The canvas is scaled by CSS, so every pointer position is mapped back
// into the 1280x800 playfield before hit-testing.

import { VIEW_W, VIEW_H } from './render.js';
import { GROUND_Y } from './rain.js';
import { startRound, catchFalling, submitWord } from './game.js';
import { pickFromTray, unpickLast, clearWord } from './tray.js';

/** Map a pointer event to playfield coordinates. */
function toPlayfield(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

/** True when the point is inside the rectangle. */
function inside(p, x, y, w, h) {
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}

/** Handle a click on the canvas, given the live game. */
export function handleClick(game, canvas, event) {
  const p = toPlayfield(canvas, event);
  if (game.screen === 'menu') {
    if (inside(p, 490, 610, 300, 64)) startRound(game);
    return;
  }
  if (game.screen === 'over') {
    if (inside(p, 490, 620, 300, 64)) startRound(game);
    return;
  }
  if (game.screen !== 'playing') return;
  // A falling letter: catch it (tile is 52 px, centred on the letter).
  for (const letter of [...game.rain.letters]) {
    if (inside(p, letter.x - 26, letter.y - 26, 52, 52)) {
      catchFalling(game, letter);
      return;
    }
  }
  // A word tile: send that letter back to the tray.
  const word = game.tray.word;
  for (let i = 0; i < word.length; i++) {
    if (inside(p, 24 + i * 56, GROUND_Y + 72, 48, 48)) {
      const tile = word.splice(i, 1)[0];
      game.tray.caught.push(tile);
      return;
    }
  }
  // A tray tile: move it into the word.
  const caught = game.tray.caught;
  const trayX0 = VIEW_W - 24 - caught.length * 56;
  for (let i = 0; i < caught.length; i++) {
    if (inside(p, trayX0 + i * 56, GROUND_Y + 72, 48, 48)) {
      game.tray.word.push(caught.splice(i, 1)[0]);
      return;
    }
  }
}

/** Handle a key press, given the live game. */
export function handleKey(game, event) {
  const key = event.key;
  if (game.screen === 'menu') {
    if (key === 'Enter') startRound(game);
    return;
  }
  if (game.screen === 'over') {
    if (key === 'r' || key === 'R' || key === 'Enter') startRound(game);
    return;
  }
  if (key === 'p' || key === 'P') {
    if (game.screen === 'playing') game.screen = 'paused';
    else if (game.screen === 'paused') game.screen = 'playing';
    return;
  }
  if (game.screen !== 'playing') return;
  if (key === 'Enter') {
    submitWord(game);
  } else if (key === 'Backspace') {
    unpickLast(game.tray);
  } else if (key === 'Escape') {
    clearWord(game.tray);
  } else if (/^[a-zA-Z]$/.test(key)) {
    pickFromTray(game.tray, key.toUpperCase());
  }
}

/** Wire the canvas and the keyboard to the game. */
export function attachInput(game, canvas) {
  canvas.addEventListener('click', (event) => handleClick(game, canvas, event));
  window.addEventListener('keydown', (event) => {
    if (['Enter', 'Backspace', ' '].includes(event.key)) event.preventDefault();
    handleKey(game, event);
  });
}

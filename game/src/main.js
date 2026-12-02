// main.js — WORD RAIN's bootstrap: build the game, wire input, run the loop.
// With ?shot=start|play|end&seed=N it renders one frozen frame instead,
// which is how the screenshots are taken (same code, same canvas).

import { newGame, updateGame } from './game.js';
import { render, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { shotGame } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const game = shot ? shotGame(shot, seed) : newGame(seed);
attachInput(game, canvas);

// A handle for automated playtests (and for curious players in devtools):
// the live game state, its canvas, and the constants that shape it.
window.WORDRAIN = { game, canvas, VIEW_W, VIEW_H };

if (shot) {
  // One frozen frame: the clouds sit still, the letters sit where the shot put them.
  render(ctx, game, 12);
} else {
  let last = performance.now();
  const startedAt = last;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(game, dt);
    render(ctx, game, (now - startedAt) / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

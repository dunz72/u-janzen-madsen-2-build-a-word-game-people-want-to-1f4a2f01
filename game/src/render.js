// render.js — everything the player sees, drawn on one canvas:
// the sky and its falling letters, the valley floor, the tray, the word
// being spelled, the HUD, and the how-to-play / round-over screens.

import { GROUND_Y } from './rain.js';
import { letterValue } from './letters.js';
import { TRAY_MAX } from './tray.js';
import { ratingFor, ROUND_SECONDS, FLOOD_MAX } from './game.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

const TILE = 52; // falling-letter tile size
const NAVY = '#12324f';
const CREAM = '#fff8e7';
const GOLD = '#f5b301';
const GREEN = '#2e7d4f';

/** Round a rectangle path on the canvas context. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** One letter tile: rounded square, big letter, small value in the corner. */
function drawTile(ctx, x, y, size, letter, golden, small = false) {
  ctx.save();
  ctx.shadowColor = 'rgba(18,50,79,0.35)';
  ctx.shadowBlur = small ? 3 : 6;
  ctx.shadowOffsetY = small ? 2 : 3;
  roundRect(ctx, x, y, size, size, size * 0.18);
  ctx.fillStyle = golden ? GOLD : CREAM;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = golden ? 3 : 2;
  ctx.strokeStyle = golden ? '#8a5c00' : NAVY;
  ctx.stroke();
  ctx.fillStyle = golden ? '#4a3200' : NAVY;
  ctx.font = `bold ${Math.round(size * 0.58)}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, x + size / 2, y + size / 2 + 1);
  ctx.font = `bold ${Math.round(size * 0.22)}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = golden ? '#4a3200' : '#5a7a96';
  ctx.fillText(String(letterValue(letter) * (golden ? 2 : 1)), x + size - 5, y + size - 3);
  ctx.restore();
}

/** The sky: gradient, sun, drifting clouds, and the valley floor. */
function drawSky(ctx, game, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#5fb2ec');
  sky.addColorStop(0.65, '#a8d8f8');
  sky.addColorStop(1, '#dff3ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);
  // Sun, low on the right so it never sits behind the BANKED list.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1140, 480, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath();
  ctx.arc(1140, 480, 58, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift slowly with the clock.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const clouds = [
    [140, 110, 90], [420, 70, 70], [700, 130, 100], [980, 60, 64], [240, 200, 60],
  ];
  for (const [cx, cy, cw] of clouds) {
    const x = ((cx + time * 6) % (VIEW_W + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(x, cy, cw, cw * 0.32, 0, 0, Math.PI * 2);
    ctx.ellipse(x - cw * 0.5, cy + 8, cw * 0.55, cw * 0.26, 0, 0, Math.PI * 2);
    ctx.ellipse(x + cw * 0.5, cy + 8, cw * 0.55, cw * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Valley floor: green strip, puddles where grounded letters landed.
  ctx.fillStyle = '#57a773';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 34);
  ctx.fillStyle = '#3f8a5c';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  ctx.fillStyle = '#8fd0f0';
  for (let i = 0; i < game.flood; i++) {
    const px = 40 + ((i * 97) % (VIEW_W - 90));
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y + 20, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Top bar: score, clock, flood meter, storm badge. */
function drawHud(ctx, game) {
  ctx.fillStyle = 'rgba(18,50,79,0.92)';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.textBaseline = 'middle';
  // Score.
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 24, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(game.score), 24, 42);
  // Combo.
  if (game.combo > 0 && game.comboTimer > 0) {
    ctx.fillStyle = '#ff9f43';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`COMBO x${game.combo + 1}`, 170, 30);
  }
  // Clock.
  const seconds = Math.ceil(game.timeLeft);
  ctx.fillStyle = seconds <= 15 ? '#ff6b6b' : '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`⏱ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, VIEW_W / 2, 30);
  // Flood meter: 12 droplet pips.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('FLOOD', VIEW_W - 24, 16);
  for (let i = 0; i < FLOOD_MAX; i++) {
    const x = VIEW_W - 24 - i * 22;
    ctx.beginPath();
    ctx.arc(x, 38, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < game.flood ? '#4db2ff' : 'rgba(255,255,255,0.25)';
    ctx.fill();
  }
  // Storm badge.
  if (game.stormLevel > 0 && game.screen === 'playing') {
    ctx.fillStyle = '#ff6b6b';
    roundRect(ctx, VIEW_W / 2 + 120, 12, 150, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`STORM +${game.stormLevel}`, VIEW_W / 2 + 195, 29);
  }
}

/** The falling letters, each wobbling gently as it drops. */
function drawFallingLetters(ctx, game) {
  for (const letter of game.rain.letters) {
    const wobbleX = Math.sin(letter.wobble) * 7;
    drawTile(ctx, letter.x + wobbleX - TILE / 2, letter.y - TILE / 2, TILE, letter.letter, letter.golden);
  }
}

/** Bottom panel: the word being spelled, the tray, and the controls hint. */
function drawBottomPanel(ctx, game) {
  ctx.fillStyle = '#12324f';
  ctx.fillRect(0, GROUND_Y + 34, VIEW_W, VIEW_H - GROUND_Y - 34);
  // Word in progress.
  const word = game.tray.word;
  const label = 'YOUR WORD  —  press ENTER to bank it';
  ctx.fillStyle = '#9fc6e8';
  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, 24, GROUND_Y + 56);
  if (word.length === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Click falling letters, or type them…', 24, GROUND_Y + 96);
  } else {
    let x = 24;
    for (const tile of word) {
      drawTile(ctx, x, GROUND_Y + 72, 48, tile.letter, tile.golden, true);
      x += 56;
    }
  }
  // Tray (caught letters) on the right.
  const trayLabel = `TRAY  (${game.tray.caught.length}/${TRAY_MAX})`;
  ctx.fillStyle = '#9fc6e8';
  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(trayLabel, VIEW_W - 24, GROUND_Y + 56);
  let x = VIEW_W - 24 - game.tray.caught.length * 56;
  if (game.tray.caught.length === 0) x = VIEW_W - 24 - 56;
  for (const tile of game.tray.caught) {
    drawTile(ctx, x, GROUND_Y + 72, 48, tile.letter, tile.golden, true);
    x += 56;
  }
  // Feedback toast.
  if (game.feedbackTimer > 0 && game.feedback) {
    ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    const color = game.feedbackKind === 'good' ? '#7bed9f' : game.feedbackKind === 'bad' ? '#ff9f9f' : '#ffffff';
    ctx.fillStyle = color;
    ctx.fillText(game.feedback, VIEW_W / 2, GROUND_Y + 132);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Click a falling letter to catch it  •  Click a tray letter (or type it) to spell  •  ENTER banks the word  •  P pauses', VIEW_W / 2, GROUND_Y + 132);
  }
  // Banked words, newest first, along the right edge of the sky.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(18,50,79,0.75)';
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('BANKED', VIEW_W - 24, 84);
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  const recent = game.wordsBanked.slice(-5).reverse();
  recent.forEach((entry, i) => {
    ctx.fillStyle = 'rgba(18,50,79,0.8)';
    ctx.fillText(`${entry.word}  +${entry.points}`, VIEW_W - 24, 106 + i * 22);
  });
}

/** The how-to-play screen: title, rules, controls, twist — the cover shot. */
function drawMenu(ctx, game) {
  ctx.fillStyle = '#12324f';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Decorative rain of letters behind the panel.
  ctx.save();
  ctx.globalAlpha = 0.16;
  const deco = ['W', 'O', 'R', 'D', 'R', 'A', 'I', 'N', 'C', 'A', 'T', 'S', 'U', 'N', 'G', 'O', 'L', 'D'];
  deco.forEach((letter, i) => {
    drawTile(ctx, 40 + (i % 9) * 140, 30 + Math.floor(i / 9) * 720, 64, letter, i % 5 === 0);
  });
  ctx.restore();
  // Panel.
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 190, 60, 900, 680, 24);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = NAVY;
  ctx.font = 'bold 84px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('WORD RAIN', VIEW_W / 2, 168);
  ctx.fillStyle = '#2e7d4f';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Catch letters. Spell words. Beat the storm.', VIEW_W / 2, 214);
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('HOW TO PLAY', 250, 272);
  ctx.font = '23px "Trebuchet MS", Verdana, sans-serif';
  const rules = [
    '1.  Letters rain from the sky — CLICK one to catch it into your tray.',
    '2.  Click tray letters (or TYPE them) to spell a word, then press ENTER.',
    '3.  Real words score points. Longer words pay more. Golden letters pay double.',
    '4.  Letters that hit the ground raise the FLOOD. 12 drops flood the valley.',
    '5.  You have 90 seconds. Every 25 seconds the storm gets faster!',
  ];
  rules.forEach((line, i) => ctx.fillText(line, 250, 312 + i * 38));
  ctx.fillStyle = '#8a5c00';
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('★  THE TWIST: the rain never waits — every letter you ignore', 250, 540);
  ctx.fillText('     floods the valley. Greedy spelling beats safe spelling!', 250, 572);
  // Start button.
  ctx.fillStyle = GREEN;
  roundRect(ctx, 490, 610, 300, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶  START  (ENTER)', VIEW_W / 2, 652);
  ctx.fillStyle = '#5a7a96';
  ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Mouse + keyboard  •  No sign-up, no network — just rain and words.', VIEW_W / 2, 712);
  void game;
}

/** The round-over screen: score, rating, stats, play again. */
function drawOver(ctx, game) {
  ctx.fillStyle = 'rgba(18,50,79,0.94)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('ROUND OVER', VIEW_W / 2, 130);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(game.overReason, VIEW_W / 2, 176);
  const rating = ratingFor(game.score, game.wordsBanked.length);
  ctx.fillStyle = '#7bed9f';
  ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`★ ${rating.title} ★`, VIEW_W / 2, 250);
  ctx.fillStyle = '#d7ecff';
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(rating.note, VIEW_W / 2, 290);
  // Score board.
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 390, 330, 500, 250, 18);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_W / 2, 372);
  ctx.fillStyle = '#2e7d4f';
  ctx.font = 'bold 76px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(game.score), VIEW_W / 2, 452);
  ctx.fillStyle = NAVY;
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  const best = game.bestWord ? `${game.bestWord.word} (+${game.bestWord.points})` : '—';
  ctx.fillText(`Words banked: ${game.wordsBanked.length}      Best word: ${best}`, VIEW_W / 2, 508);
  ctx.fillText(`Letters caught: ${game.caughtTotal}      Letters grounded: ${game.groundedTotal}`, VIEW_W / 2, 542);
  // Play again button.
  ctx.fillStyle = GREEN;
  roundRect(ctx, 490, 620, 300, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('↻  PLAY AGAIN  (R)', VIEW_W / 2, 662);
  ctx.fillStyle = '#9fc6e8';
  ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Tip: bank long words fast — combos pay +15% per chained word.', VIEW_W / 2, 724);
}

/** Pause overlay. */
function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(18,50,79,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 380);
  ctx.font = '24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Press P to keep playing', VIEW_W / 2, 430);
}

/** Draw one frame. `time` is seconds since the page loaded (drives clouds). */
export function render(ctx, game, time) {
  ctx.save();
  if (game.shake > 0) {
    const s = game.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  if (game.screen === 'menu') {
    drawMenu(ctx, game);
  } else {
    drawSky(ctx, game, time);
    drawHud(ctx, game);
    drawFallingLetters(ctx, game);
    drawBottomPanel(ctx, game);
    if (game.screen === 'over') drawOver(ctx, game);
    if (game.screen === 'paused') drawPaused(ctx);
  }
  ctx.restore();
}

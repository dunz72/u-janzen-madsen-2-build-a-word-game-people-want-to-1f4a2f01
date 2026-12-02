// game.js — the round itself: menu → playing → round over, with the score,
// the 90-second clock, the flood meter, combos, and the feedback the player sees.

import { newRain, updateRain, removeLetter } from './rain.js';
import { newTray, catchLetter, bankWord } from './tray.js';

export const ROUND_SECONDS = 90;
export const FLOOD_MAX = 12; // grounded letters that end the round early
export const TRAY_MAX = 8;

/** mulberry32: a tiny seeded random, so a screenshot seed replays the same rain. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh game: on the how-to-play screen, nothing scored yet. */
export function newGame(seed = 1) {
  return {
    screen: 'menu', // menu | playing | paused | over
    seed,
    random: seededRandom(seed),
    rain: newRain(),
    tray: newTray(),
    score: 0,
    wordsBanked: [],
    bestWord: null,
    timeLeft: ROUND_SECONDS,
    flood: 0,
    stormLevel: 0, // rises every 25 s: the rain falls faster and thicker
    combo: 0,
    comboTimer: 0,
    feedback: '', // the toast line under the word area
    feedbackKind: 'info', // info | good | bad
    feedbackTimer: 0,
    shake: 0, // screen shake on a rejected word
    groundedTotal: 0,
    caughtTotal: 0,
    overReason: '',
  };
}

/** Show a feedback toast for a few seconds. */
export function say(game, text, kind = 'info') {
  game.feedback = text;
  game.feedbackKind = kind;
  game.feedbackTimer = 2.6;
}

/** Start a round from the menu (or restart after one ends). */
export function startRound(game) {
  const seed = game.seed;
  const fresh = newGame(seed);
  Object.assign(game, fresh, { screen: 'playing' });
  say(game, 'Catch falling letters — spell a word, press ENTER!', 'info');
}

/** The storm level from the clock: 0 at the start, +1 every 25 seconds. */
export function stormLevelFor(timeLeft) {
  return Math.min(3, Math.floor((ROUND_SECONDS - timeLeft) / 25));
}

/** Catch a falling letter into the tray. */
export function catchFalling(game, letter) {
  if (catchLetter(game.tray, letter)) {
    removeLetter(game.rain, letter);
    game.caughtTotal += 1;
  } else {
    say(game, 'Tray full! Bank a word first (ENTER).', 'bad');
  }
}

/** Bank the word in progress; a combo builds when words land close together. */
export function submitWord(game) {
  const result = bankWord(game.tray);
  if (!result.ok) {
    say(game, result.reason, 'bad');
    game.shake = 0.35;
    game.combo = 0;
    return result;
  }
  let points = result.points;
  if (game.comboTimer > 0) {
    game.combo += 1;
    points = Math.round(points * (1 + 0.15 * game.combo));
  } else {
    game.combo = 0;
  }
  game.comboTimer = 8;
  game.score += points;
  game.wordsBanked.push({ word: result.word, points });
  if (!game.bestWord || points > game.bestWord.points) {
    game.bestWord = { word: result.word, points };
  }
  const comboNote = game.combo > 0 ? `  Combo x${game.combo + 1}!` : '';
  say(game, `+${points}  "${result.word}" banked!${comboNote}`, 'good');
  return { ...result, points };
}

/** End the round and write its one-line verdict. */
export function endRound(game, reason) {
  game.screen = 'over';
  game.overReason = reason;
  game.rain.letters = [];
}

/** A rating for the final score, shown on the round-over screen. */
export function ratingFor(score, words) {
  if (score >= 260) return { title: 'STORM MASTER', note: 'You tamed the whole storm.' };
  if (score >= 170) return { title: 'WORD WIZARD', note: 'A downpour of fine words.' };
  if (score >= 100) return { title: 'RAIN CATCHER', note: 'Solid spelling under pressure.' };
  if (score >= 50) return { title: 'PUDDLE JUMPER', note: 'Warm-up round — the rain will wait.' };
  if (words > 0) return { title: 'FIRST DROPS', note: 'You banked a word — now chase more.' };
  return { title: 'ALL WET', note: 'No words banked. Catch letters, spell, ENTER!' };
}

/** Advance the round by `dt` seconds: rain, clock, flood, storm, timers. */
export function updateGame(game, dt) {
  if (game.screen !== 'playing') return;
  if (game.feedbackTimer > 0) game.feedbackTimer -= dt;
  if (game.shake > 0) game.shake -= dt;
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }
  game.timeLeft -= dt;
  game.stormLevel = stormLevelFor(Math.max(0, game.timeLeft));
  const grounded = updateRain(game.rain, dt, game.random, game.stormLevel);
  if (grounded.length > 0) {
    game.flood += grounded.length;
    game.groundedTotal += grounded.length;
    if (game.flood < FLOOD_MAX) {
      say(game, `A letter hit the ground! Flood ${game.flood}/${FLOOD_MAX}.`, 'bad');
    }
  }
  if (game.flood >= FLOOD_MAX) {
    endRound(game, 'The valley flooded — too many letters hit the ground.');
    return;
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    endRound(game, 'Time! The storm passed — here is your harvest.');
  }
}

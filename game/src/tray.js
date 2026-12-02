// tray.js — the player's caught letters, the word they are spelling,
// and the scoring when a word is banked.

import { isWord } from './wordlist.js';
import { letterValue } from './letters.js';

export const TRAY_MAX = 8;

/** A fresh tray: no caught letters, no word in progress. */
export function newTray() {
  return { caught: [], word: [] };
}

/** Try to catch a falling letter. Returns false when the tray is full. */
export function catchLetter(tray, letter) {
  if (tray.caught.length >= TRAY_MAX) return false;
  tray.caught.push({ letter: letter.letter, golden: letter.golden });
  return true;
}

/** Move a caught letter into the word being spelled. Returns false if absent. */
export function pickFromTray(tray, letterChar) {
  const at = tray.caught.findIndex((c) => c.letter === letterChar);
  if (at === -1) return false;
  tray.word.push(tray.caught.splice(at, 1)[0]);
  return true;
}

/** Send the last letter of the word back to the tray. */
export function unpickLast(tray) {
  const tile = tray.word.pop();
  if (tile) tray.caught.push(tile);
}

/** Send the whole word back to the tray. */
export function clearWord(tray) {
  while (tray.word.length > 0) unpickLast(tray);
}

/** The word the player is spelling right now, as plain text. */
export function wordText(tray) {
  return tray.word.map((tile) => tile.letter).join('');
}

/** Points a word is worth: letter values, golden tiles doubled, longer words pay more. */
export function scoreWord(tiles) {
  const base = tiles.reduce(
    (sum, tile) => sum + letterValue(tile.letter) * (tile.golden ? 2 : 1),
    0,
  );
  const lengthBonus = 1 + 0.2 * Math.max(0, tiles.length - 3);
  return Math.round(base * lengthBonus);
}

/**
 * Try to bank the word in progress. Returns { ok, points, word } on success,
 * or { ok: false, reason } when the word is too short or not in the dictionary.
 * A banked word consumes its tiles; a rejected word keeps them for editing.
 */
export function bankWord(tray) {
  const word = wordText(tray);
  if (word.length < 3) return { ok: false, reason: 'Need 3+ letters — keep spelling!' };
  if (!isWord(word)) return { ok: false, reason: `"${word}" is not a word — try another!` };
  const points = scoreWord(tray.word);
  tray.word = [];
  return { ok: true, points, word };
}

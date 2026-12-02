// rain.js — the storm itself: spawning falling letters, moving them down,
// and reporting the ones that hit the ground (they feed the flood meter).

import { makeLetter } from './letters.js';

export const GROUND_Y = 620; // the valley floor inside the 1280x800 playfield
export const RAIN_WIDTH = 1280;

/** A fresh, empty sky. */
export function newRain() {
  return {
    letters: [],
    spawnIn: 0.4, // seconds until the next letter drops
    elapsed: 0,
  };
}

/**
 * Advance the rain by `dt` seconds. Letters fall (with a gentle wobble);
 * a letter that reaches the ground is removed and reported as grounded.
 * Returns the letters that hit the ground this tick.
 */
export function updateRain(rain, dt, random, stormLevel) {
  rain.elapsed += dt;
  const grounded = [];
  const spawnEvery = Math.max(0.34, 0.78 - stormLevel * 0.11);
  rain.spawnIn -= dt;
  if (rain.spawnIn <= 0) {
    rain.letters.push(makeLetter(random, RAIN_WIDTH, 0.06));
    rain.spawnIn = spawnEvery * (0.7 + random() * 0.6);
  }
  for (const letter of rain.letters) {
    letter.y += letter.speed * (1 + stormLevel * 0.14) * dt;
    letter.wobble += letter.wobbleSpeed * dt;
  }
  rain.letters = rain.letters.filter((letter) => {
    if (letter.y >= GROUND_Y) {
      grounded.push(letter);
      return false;
    }
    return true;
  });
  return grounded;
}

/** Remove a letter from the sky (when the player catches it). */
export function removeLetter(rain, letter) {
  const at = rain.letters.indexOf(letter);
  if (at !== -1) rain.letters.splice(at, 1);
}

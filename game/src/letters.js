// letters.js — what a falling letter is worth and how often each one rains down.
// Values follow the familiar Scrabble-style ladder (common letters cheap, rare ones rich);
// the spawn bag is weighted the same way, so the rain feels like real words.

export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// How many copies of each letter go into the rain bag (frequency ≈ real English).
const LETTER_BAG = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4,
  M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1,
  Y: 2, Z: 1,
};

const BAG = Object.entries(LETTER_BAG).flatMap(([letter, count]) =>
  Array.from({ length: count }, () => letter),
);

/** Pick a letter from the weighted bag using the game's seeded random. */
export function drawLetter(random) {
  return BAG[Math.floor(random() * BAG.length)];
}

/** Points a single letter is worth (before the golden doubling). */
export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

/**
 * One falling letter: its character, where it is, how fast it falls,
 * and whether it is golden (rare, worth double, drawn in gold).
 */
export function makeLetter(random, width, goldenChance) {
  const golden = random() < goldenChance;
  return {
    letter: drawLetter(random),
    x: 60 + random() * (width - 120),
    y: -30,
    speed: 70 + random() * 45,
    golden,
    wobble: random() * Math.PI * 2,
    wobbleSpeed: 1 + random() * 2,
    caught: false,
  };
}

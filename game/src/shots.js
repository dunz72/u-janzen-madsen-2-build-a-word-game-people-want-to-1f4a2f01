// shots.js — deterministic states for the screenshots, so each one is a real
// render of the game's own code in a browser (never edited or composited).
// ?shot=start  → the how-to-play screen (the cover)
// ?shot=play   → a round in progress, mid-spell, with feedback and banked words
// ?shot=end    → the round-over screen with the final score and rating

import { newGame, say, seededRandom } from './game.js';
import { makeLetter } from './letters.js';

/** Falling letters frozen at fixed spots for the mid-round shot. */
function stagedLetters(random) {
  const spots = [
    { x: 180, y: 170 }, { x: 330, y: 260 }, { x: 520, y: 150 }, { x: 690, y: 300 },
    { x: 860, y: 190 }, { x: 1030, y: 270 }, { x: 1150, y: 330 }, { x: 420, y: 420 },
    { x: 760, y: 470 }, { x: 960, y: 400 },
  ];
  return spots.map((spot) => {
    const letter = makeLetter(random, 1280, 0.06);
    letter.x = spot.x;
    letter.y = spot.y;
    return letter;
  });
}

/**
 * Build the game state for a screenshot. Returns the game; the caller renders
 * one frame of it. `shot` is start | play | end; `seed` fixes the rain.
 */
export function shotGame(shot, seed = 1) {
  const game = newGame(seed);
  if (shot === 'start') {
    game.screen = 'menu';
    return game;
  }
  if (shot === 'play') {
    const random = seededRandom(seed);
    game.screen = 'playing';
    game.score = 84;
    game.timeLeft = 41;
    game.flood = 3;
    game.groundedTotal = 3;
    game.caughtTotal = 14;
    game.stormLevel = 1;
    game.rain.letters = stagedLetters(random);
    // The golden tile in the tray pays double — the twist, visible at a glance.
    game.tray.caught = [
      { letter: 'S', golden: false }, { letter: 'U', golden: false },
      { letter: 'N', golden: false }, { letter: 'G', golden: true },
      { letter: 'O', golden: false }, { letter: 'L', golden: false },
      { letter: 'D', golden: false },
    ];
    game.tray.word = [
      { letter: 'R', golden: false }, { letter: 'A', golden: false },
      { letter: 'I', golden: false }, { letter: 'N', golden: false },
    ];
    game.wordsBanked = [
      { word: 'CAT', points: 18 },
      { word: 'SUN', points: 22 },
      { word: 'GOLD', points: 44 },
    ];
    game.bestWord = { word: 'GOLD', points: 44 };
    say(game, '+44  "GOLD" banked!  Combo x2!', 'good');
    game.feedbackTimer = 99; // keep the toast on screen for the shot
    return game;
  }
  if (shot === 'end') {
    game.screen = 'over';
    game.score = 187;
    game.timeLeft = 0;
    game.flood = 4;
    game.groundedTotal = 4;
    game.caughtTotal = 31;
    game.wordsBanked = [
      { word: 'CAT', points: 18 }, { word: 'SUN', points: 22 },
      { word: 'GOLD', points: 44 }, { word: 'RAIN', points: 39 },
      { word: 'STORM', points: 64 },
    ];
    game.bestWord = { word: 'STORM', points: 64 };
    game.overReason = 'Time! The storm passed — here is your harvest.';
    return game;
  }
  return game;
}

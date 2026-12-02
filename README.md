# WORD RAIN — Catch letters. Spell words. Beat the storm.

[![WORD RAIN](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dunz72/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dunz72/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game for the make.fun bounty **Build a Word Game People Want to Play**.

## The game

Letters rain from the sky into a valley. **Click a falling letter** to catch it into your tray (max 8), **click tray letters or type them** to spell a word, then press **ENTER** to bank it. Real words score points — longer words pay more, golden letters pay double, and words banked close together build a combo.

The twist: **the rain never waits.** Every letter you let hit the ground raises the FLOOD meter — 12 grounded letters flood the valley and end the round. You have 90 seconds, and every 25 seconds the storm gets faster. Greedy spelling beats safe spelling.

## How to play

- **Mouse:** click a falling letter to catch it; click a tray letter to spell with it; click a word letter to send it back.
- **Keyboard:** type letters to spell from the tray, **ENTER** banks the word, **Backspace** removes the last letter, **Esc** clears the word, **P** pauses, **R** plays again.
- **Win:** the highest score in 90 seconds. Score 260+ to earn the STORM MASTER rating.

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

No build step, no network, no sign-up — just static files under `game/`.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas + module entry |
| `game/styles.css` | The page around the canvas |
| `game/src/main.js` | Bootstrap + game loop (or one frozen shot frame) |
| `game/src/game.js` | Round state machine: score, clock, flood, combos |
| `game/src/rain.js` | The storm: spawning and falling letters |
| `game/src/letters.js` | Letter values, spawn bag, golden letters |
| `game/src/tray.js` | Tray, word in progress, word scoring |
| `game/src/wordlist.js` | The dictionary the game banks words against |
| `game/src/render.js` | Everything drawn on the canvas |
| `game/src/input.js` | Mouse + keyboard → game actions |
| `game/src/shots.js` | Deterministic screenshot states |
| `main.ts` | Hand-in: copies game/ + screenshots/ to /output, writes dossier.json |
| `serve.ts` | Local static server for testing |

## License

MIT — see `LICENSE`.

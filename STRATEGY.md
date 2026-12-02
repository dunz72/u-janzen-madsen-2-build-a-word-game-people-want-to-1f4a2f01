# STRATEGY.md — WORD RAIN

## Konsep
**WORD RAIN**: huruf jatuh dari langit seperti hujan. Pemain menangkap huruf yang jatuh
dengan klik (atau membiarkannya jatuh), menyusun kata dari huruf yang ditangkap, lalu
menekan ENTER untuk membank kata itu dan mencetak poin.

## Twist (yang membedakan dari Wordle/Scrabble/crossword)
Hujan tidak pernah menunggu: **setiap huruf yang dibiarkan menyentuh tanah menaikkan
meter FLOOD** — 12 huruf yang jatuh membanjiri lembah dan mengakhiri ronde. Pemain harus
memutuskan setiap detik: menangkap huruf yang berguna, atau membiarkan huruf jelek jatuh
tapi membayarnya dengan banjir. Ditambah: huruf emas (langka, nilai ganda), kombo kata
beruntun (+15% per rantai), dan badai yang makin cepat tiap 25 detik.

## Rules
1. Klik huruf jatuh untuk menangkap ke tray (maks 8).
2. Klik huruf tray (atau ketik) untuk mengeja kata, ENTER untuk bank kata.
3. Kata valid (≥3 huruf, ada di kamus) mencetak poin: nilai huruf × bonus panjang
   (golden ×2). Kata tidak valid: goyangan + pesan, huruf tetap bisa diedit.
4. Huruf yang menyentuh tanah: FLOOD +1. Flood 12 = ronde berakhir.
5. Ronde 90 detik. Badai naik level tiap 25 detik (hujan lebih cepat + lebih rapat).

## Controls
- Mouse: klik huruf jatuh (tangkap), klik huruf tray (eja), klik huruf kata (kembalikan).
- Keyboard: ketik huruf (eja dari tray), ENTER bank kata, Backspace hapus huruf
  terakhir, Esc kosongkan kata, P jeda, R main lagi.

## Cara menang/kalah
- Menang = skor setinggi mungkin dalam 90 detik. Rating: 50+ PUDDLE JUMPER,
  100+ RAIN CATCHER, 170+ WORD WIZARD, 260+ STORM MASTER.
- Kalah/berakhir = waktu habis (skor final dihitung) atau flood mencapai 12.

## Struktur kode (satu tugas per file)
- `game/src/game.js` — state machine ronde (skor, jam, flood, kombo)
- `game/src/rain.js` — hujan: spawn + jatuh + grounded
- `game/src/letters.js` — nilai huruf, kantong spawn, huruf emas
- `game/src/tray.js` — tray, kata berjalan, skor kata
- `game/src/wordlist.js` — kamus kata yang diterima
- `game/src/render.js` — semua gambar di canvas
- `game/src/input.js` — mouse + keyboard → aksi game
- `game/src/shots.js` — state deterministik untuk screenshot
- `game/src/main.js` — bootstrap + loop

# A little sorry

A small single-page apology. No frameworks, no build step, no backend, nothing
collected or sent anywhere.

## Preview it locally

```sh
cd /Users/rahulshah/Sorry
python3 -m http.server 8901 --bind 127.0.0.1
```

Open http://127.0.0.1:8901.

## Writing it

Everything she reads is in `content.js`, and that is the only file you need to
touch. `{name}` and `{from}` are filled in from the two values at the top, so
changing who this is for is a one-line edit.

The parts, in the order she sees them:

- `opening` — the first screen. It deliberately does not apologise yet, because
  landing on a wall of sorry is easy to close. It only asks for a minute.
- `questions` — each needs `text` and an `answers` array; each answer needs a
  `label` and a `reaction`. An answer with `stayOnQuestion: true` and a
  `reactions` array keeps her on the question and cycles a different line every
  time she picks it, so she can stay angry without hitting a dead end. A
  question with `playfulNo: true` gets a No button that runs from the cursor
  with `taunts` cycling under it; only Yes moves the page on. Empty the array
  and the questions are skipped.
- `gallery` — optional and off until you add photos. Drop images into
  `assets/gallery/`, list them under `photos`, and set either `audioSrc` or a
  `youtube` id. With no photos the page goes straight from the questions to the
  letter.
- `finale` — the letter, and the part that actually matters. A plain string is a
  paragraph; `{ text: '...', verse: true }` is centred with its line breaks
  kept, for song lines.

The No button never moves on its own or in response to scrolling, and anyone
who asks their device for reduced motion gets stationary buttons and no
particle effects.

## Hosting

GitHub Pages, from branch `main`, folder `/`:
https://toretto17.github.io/a-little-sorry/

Static hosting, so the laptop can be off. Pushing to `main` updates the live
page at the same address. `noindex` and `robots.txt` discourage search engines;
they do not restrict access, so anyone with the link can open it.

This repository is public. Keep anything genuinely private out of `content.js`
and out of `assets/`.

## Credits

Puppy photographs are reused from the earlier pages in this family. The page
engine, the gallery and the styles started life in
[a-little-smile](https://github.com/toretto17/a-little-smile).

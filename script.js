 'use strict';
const C = window.SORRY_CONTENT;
const app = document.getElementById('app');
/* Her name is written once in content.js and {name}/{from} stand in for it
   everywhere else, so changing who this is for is a one-line edit. */
function fill(text) {
  return String(text ?? '').replace(/\{name\}/g, C.name).replace(/\{from\}/g, C.from);
}
/* The photo chapter is optional. Without photos there is nothing to show, and
   walking her into an empty gallery would strand her one screen short of the
   letter, which is the only screen that matters. */
function hasGallery() {
  return !!(C.gallery && C.gallery.photos.length && (C.gallery.audioSrc || C.gallery.youtube));
}
function hasCards() { return !!(C.cards && C.cards.items && C.cards.items.length); }
/* Where the questions hand over to, given what has actually been written. */
function afterQuestions() { return hasCards() ? 2 : hasGallery() ? 6 : 11; }
let scene = 0, question = 0, history = [];
let cleanups = [];
function cleanupScene() { cleanups.forEach(cleanup => cleanup()); cleanups = []; }
function el(tag, text, className) { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (className) node.className = className; return node; }
function button(label, action, primary = false) { const b = el('button', label, primary ? 'primary' : ''); b.type = 'button'; b.addEventListener('click', action); return b; }
function title(parent, eyebrow, heading, body) { if (eyebrow) parent.append(el('div', eyebrow, 'eyebrow')); parent.append(el('h1', heading)); if (body) parent.append(el('p', body)); }
function go(next) { history.push({scene, question}); scene = next; render(); }
function next() { go(scene + 1); }
function actions(parent, ...buttons) { const row = el('div', undefined, 'actions'); row.append(...buttons); parent.append(row); }
// Always derive elapsed time from the clock; a suspended tab cannot lose seconds.
function elapsedParts(start, now = Date.now()) {
  const timestamp = Date.parse(start);
  if (!Number.isFinite(timestamp)) return null;
  const total = Math.max(0, Math.floor((now - timestamp) / 1000));
  return { days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
}
function addCounter(parent) {
  if (!C.startedTalkingAt) return;
  const counter = el('div', undefined, 'together-counter');
  counter.setAttribute('role', 'timer');
  counter.setAttribute('aria-live', 'off');
  const values = {};
  ['days', 'hours', 'minutes', 'seconds'].forEach(unit => {
    const cell = el('div', undefined, 'counter-cell');
    values[unit] = el('strong', '00');
    cell.append(values[unit], el('span', unit)); counter.append(cell);
  });
  parent.append(el('p', 'Since our first hello ❤️', 'counter-caption'), counter);
  const update = () => {
    const parts = elapsedParts(C.startedTalkingAt);
    if (!parts) { counter.hidden = true; return; }
    Object.entries(parts).forEach(([unit, value]) => { values[unit].textContent = String(value).padStart(2, '0'); });
  };
  update();
  const interval = setInterval(update, 1000);
  document.addEventListener('visibilitychange', update);
  cleanups.push(() => { clearInterval(interval); document.removeEventListener('visibilitychange', update); });
}
function reduceMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
/* Slide to let him in. A drag is a smaller thing to agree to than a button
   marked "forgive me", and it cannot be done by accident.

   It is a real ARIA slider rather than a decorated div: a control you can only
   operate by dragging is unusable with a keyboard or a screen reader, and on
   this page that would mean she simply cannot get in. */
function slideToUnlock(parent, onUnlock) {
  const lock = el('div', undefined, 'slide-lock');
  const track = el('div', undefined, 'slide-track');
  const filled = el('div', undefined, 'slide-fill');
  const label = el('span', fill(C.opening.slideLabel), 'slide-label');
  const handle = el('span', '♥', 'slide-handle');
  handle.tabIndex = 0;
  handle.setAttribute('role', 'slider');
  handle.setAttribute('aria-label', fill(C.opening.slideLabel));
  handle.setAttribute('aria-valuemin', '0');
  handle.setAttribute('aria-valuemax', '100');
  handle.setAttribute('aria-valuenow', '0');
  label.setAttribute('aria-hidden', 'true');
  track.append(filled, label, handle);
  lock.append(track);
  parent.append(lock);

  let progress = 0;
  let unlocked = false;
  /* How far the handle can travel: the track, less the handle and the 5px it
     is inset by at each end. */
  const travel = () => Math.max(1, track.clientWidth - handle.offsetWidth - 10);

  function draw() {
    handle.style.transform = `translateX(${progress * travel()}px)`;
    filled.style.width = `${progress * 100}%`;
    /* The label fades out as she pushes through it, so the two never overlap
       into something unreadable. */
    label.style.opacity = String(Math.max(0, 1 - progress * 2.1));
    handle.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  }
  function set(next) { progress = Math.min(1, Math.max(0, next)); draw(); }
  /* The shimmer on the label is a CSS animation, and an animation outranks the
     inline opacity above. Once she is actually moving the handle it has to
     stop or the label will not fade. */
  function wake() { lock.classList.add('is-active'); }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    set(1);
    lock.classList.add('is-unlocked');
    label.textContent = fill(C.opening.unlocked);
    label.style.opacity = '1';
    label.removeAttribute('aria-hidden');
    label.setAttribute('role', 'status');
    handle.removeAttribute('tabindex');
    handle.setAttribute('aria-disabled', 'true');
    const move = setTimeout(onUnlock, reduceMotion() ? 500 : 1500);
    cleanups.push(() => clearTimeout(move));
  }

  let dragging = false;
  let startX = 0;
  let startProgress = 0;
  handle.addEventListener('pointerdown', event => {
    if (unlocked) return;
    dragging = true; startX = event.clientX; startProgress = progress;
    wake();
    lock.classList.add('is-dragging');
    handle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  handle.addEventListener('pointermove', event => {
    if (!dragging || unlocked) return;
    set(startProgress + (event.clientX - startX) / travel());
    if (progress >= 0.995) { dragging = false; lock.classList.remove('is-dragging'); unlock(); }
  });
  /* Letting go short of the end springs the handle back, the way a phone lock
     screen does. Nine tenths counts as arriving, so a fingertip that stops a
     few pixels early is not punished for it. */
  function release() {
    if (!dragging || unlocked) return;
    dragging = false;
    lock.classList.remove('is-dragging');
    if (progress >= 0.9) unlock(); else set(0);
  }
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);

  handle.addEventListener('keydown', event => {
    if (unlocked) return;
    const step = 0.15;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { wake(); set(progress + step); }
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { wake(); set(progress - step); }
    else if (event.key === 'Home') { wake(); set(0); }
    else if (event.key === 'End' || event.key === 'Enter' || event.key === ' ') { wake(); unlock(); }
    else return;
    event.preventDefault();
    if (progress >= 0.995) unlock();
  });

  /* Travel is measured in pixels, so a rotated phone has to be re-measured. */
  const redraw = () => draw();
  window.addEventListener('resize', redraw);
  cleanups.push(() => window.removeEventListener('resize', redraw));
  requestAnimationFrame(draw);
  return lock;
}
function celebrateYes(response, q, answer) {
  response.replaceChildren(el('span', answer.reaction));
  response.className = 'reaction heart-reaction';
  response.hidden = false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const burst = el('div', undefined, 'heart-burst');
  burst.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 16; i++) {
    const particle = el('span', i % 3 === 0 ? '♡' : '♥', 'heart-particle');
    const angle = i * Math.PI * 2 / 16;
    particle.style.setProperty('--x', `${Math.cos(angle) * (110 + i % 4 * 35)}px`);
    particle.style.setProperty('--y', `${Math.sin(angle) * (100 + i % 5 * 25) - 90}px`);
    particle.style.setProperty('--delay', `${i % 6 * 45}ms`);
    particle.style.setProperty('--turn', `${i % 2 ? 28 : -28}deg`);
    burst.append(particle);
  }
  response.append(burst);
  const removeTimer = setTimeout(() => burst.remove(), 2200);
  cleanups.push(() => { clearTimeout(removeTimer); burst.remove(); });
}
function addFinalAudio(parent, cues) {
  const audio = el('audio');
  audio.preload = 'auto';
  audio.volume = 0.8;
  audio.controls = false;
  audio.hidden = true;
  parent.append(audio);
  let disposed = false;
  let cancelCompletion = () => {};
  function play(key, onFinished) {
    if (disposed || !cues[key]) return;
    cancelCompletion();
    let finish = () => {};
    if (onFinished) {
      let done = false;
      const deadline = setTimeout(() => finish(), 15000);
      finish = () => {
        if (done || disposed) return;
        done = true;
        clearTimeout(deadline);
        audio.removeEventListener('ended', finish);
        audio.removeEventListener('error', finish);
        onFinished();
      };
      audio.addEventListener('ended', finish);
      audio.addEventListener('error', finish);
      cancelCompletion = () => {
        done = true; clearTimeout(deadline);
        audio.removeEventListener('ended', finish);
        audio.removeEventListener('error', finish);
      };
    }
    audio.pause();
    audio.src = cues[key].src;
    audio.currentTime = 0;
    try {
      // Called synchronously from Last question or an answer click.
      const promise = audio.play();
      if (promise && typeof promise.catch === 'function') promise.catch(finish);
    } catch (_) { finish(); }
  }
  const pauseWhenHidden = () => { if (document.hidden) audio.pause(); };
  document.addEventListener('visibilitychange', pauseWhenHidden);
  cleanups.push(() => {
    disposed = true; cancelCompletion();
    audio.pause(); audio.removeAttribute('src'); audio.load();
    document.removeEventListener('visibilitychange', pauseWhenHidden);
  });
  return { play };
}
function celebrateRupees(response, answer) {
  response.replaceChildren(el('h2', answer.winTitle, 'win-title'), el('p', answer.reaction));
  response.className = 'reaction quiz-winner';
  response.hidden = false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rain = el('div', undefined, 'rupee-rain');
  rain.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 32; i++) {
    const note = el('span', '₹', 'rupee-note');
    note.style.setProperty('--left', `${(i * 37) % 100}%`);
    note.style.setProperty('--delay', `${i % 8 * 120}ms`);
    note.style.setProperty('--duration', `${2.6 + i % 5 * 0.3}s`);
    note.style.setProperty('--drift', `${i % 2 ? 65 : -65}px`);
    note.style.setProperty('--spin', `${i % 2 ? 350 : -350}deg`);
    rain.append(note);
  }
  document.body.append(rain);
  const removeTimer = setTimeout(() => rain.remove(), 5200);
  cleanups.push(() => { clearTimeout(removeTimer); rain.remove(); });
}
function addPlayfulNo(choices, yes, response, q) {
  let attempts = 0, lastAttempt = -Infinity, lastPointer = null, finished = false;
  const no = button(q.noLabel || 'No 🙄', event => { event.preventDefault(); escape(event); });
  no.className = 'runaway-no';
  choices.classList.add('playful-choices');
  choices.append(no);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function relocate(point) {
    const area = choices.getBoundingClientRect();
    const rect = no.getBoundingClientRect();
    const yesRect = yes.getBoundingClientRect();
    const maxX = Math.max(0, area.width - rect.width - 8);
    const maxY = Math.max(0, area.height - rect.height - 8);
    let best = { x: 4, y: maxY }, score = -Infinity;
    // Keep the target inside its arena, clear of Yes, and away from the pointer.
    for (let i = 0; i < 35; i++) {
      const x = 4 + Math.random() * Math.max(0, maxX - 4);
      const y = 4 + Math.random() * Math.max(0, maxY - 4);
      const left = area.left + x, top = area.top + y;
      if (left < yesRect.right + 14 && left + rect.width > yesRect.left - 14 && top < yesRect.bottom + 14 && top + rect.height > yesRect.top - 14) continue;
      const distance = point ? Math.hypot(left + rect.width / 2 - point.x, top + rect.height / 2 - point.y) : Math.hypot(x, y);
      if (distance > score) { best = { x, y }; score = distance; }
    }
    no.style.left = `${best.x}px`; no.style.top = `${best.y}px`;
  }
  function escape(event) {
    if (finished || no.hidden) return;
    if (event) event.preventDefault();
    const now = performance.now();
    if (now - lastAttempt < 450) {
      if (!reducedMotion) relocate(lastPointer);
      return;
    }
    lastAttempt = now;
    attempts++;
    response.hidden = false;
    response.textContent = q.taunts[(attempts - 1) % q.taunts.length];
    if (!reducedMotion) relocate(event && Number.isFinite(event.clientX) ? { x: event.clientX, y: event.clientY } : lastPointer);
  }
  no.addEventListener('pointerdown', escape);
  choices.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || no.hidden || finished) return;
    // Ignore synthetic entry caused by moving a button under a stationary cursor.
    if (lastPointer && Math.hypot(lastPointer.x - event.clientX, lastPointer.y - event.clientY) < 2) return;
    lastPointer = { x: event.clientX, y: event.clientY };
    const rect = no.getBoundingClientRect();
    const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
    const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
    if (Math.hypot(dx, dy) < 32) escape(event);
  });
  // No timer or hover-entry handler: scrolling must not trigger the trick.
  const resize = () => {
    if (no.hidden || !attempts) return;
    const area = choices.getBoundingClientRect();
    const rect = no.getBoundingClientRect();
    no.style.left = `${Math.max(4, Math.min(parseFloat(no.style.left) || 4, area.width - rect.width - 8))}px`;
    no.style.top = `${Math.max(4, Math.min(parseFloat(no.style.top) || 4, area.height - rect.height - 8))}px`;
  };
  window.addEventListener('resize', resize);
  cleanups.push(() => window.removeEventListener('resize', resize));
  yes.addEventListener('click', () => { finished = true; no.hidden = true; });
}
function render() {
  cleanupScene();
  if (scene < 6) window.SmileGallery.stop();
  app.replaceChildren();
  document.getElementById('back').hidden = !history.length;
  document.getElementById('navigation').hidden = false;
  document.body.classList.toggle('is-opening', scene === 0);
  const wrap = el('section', undefined, scene === 0 || scene === 1 || scene === 2 ? 'sorry-stage' : 'center');
  if (scene === 0) {
    /* One card, centred, nothing else on the screen. The whole job of this
       screen is that she does the one small thing it asks for. */
    const card = el('div', undefined, 'sorry-card');
    const image = el('img', undefined, 'sorry-art');
    image.src = 'assets/sorry-duck-720.jpg';
    image.alt = fill(C.opening.alt);
    image.width = 720; image.height = 720;
    image.decoding = 'async';
    card.append(image, el('h1', fill(C.opening.heading), 'sorry-heading'), el('p', fill(C.opening.body), 'sorry-body'));
    slideToUnlock(card, next);
    wrap.append(card);
  } else if (scene === 1) {
    /* Each question is its own card, in the same shape as the opening one. A
       standing page heading above it only competed with the question itself,
       which is the single thing she is meant to be reading. */
    const card = el('div', undefined, 'sorry-card question-card');
    wrap.append(card);
    if (!C.questions.length) {
      title(card, '', fill(C.questionsIntro.heading), fill(C.questionsIntro.emptyBody));
      actions(card, button(fill(C.questionsIntro.emptyButton), () => go(afterQuestions()), true));
    } else {
      const q = C.questions[question];
      if (q.finalRound) {
        card.classList.add('final-round');
      }
      if (q.showCounter) addCounter(card);
      /* The question is the h1 here. The page focuses the first h1 on every
         screen so a screen reader announces it, and on this screen the thing
         worth announcing is what she is being asked. */
      card.append(el('p', `${question + 1} of ${C.questions.length}`, 'question-progress'),
                  el('h1', fill(q.text), 'question-title'));
      if (q.subtext) card.append(el('p', fill(q.subtext), 'question-subtext'));
      const response = el('div', '', 'reaction'); response.setAttribute('role', 'status'); response.hidden = true;
      const choices = el('div', undefined, 'actions');
      const advance = button(fill(question + 1 < C.questions.length ? C.questionsIntro.nextLabel : C.questionsIntro.lastLabel), () => { if(question + 1 < C.questions.length) { history.push({scene, question}); question++; render(); } else go(afterQuestions()); }, true); advance.hidden = true;
      const finalAudio = q.finalRound ? addFinalAudio(card, q.audio) : null;
      let wonFinal = false;
      if (q.stationaryChoices) choices.classList.add('stationary-choices');
      let followUpTimer = null;
      const cancelFollowUp = () => {
        if (followUpTimer !== null) clearTimeout(followUpTimer);
        followUpTimer = null;
      };
      cleanups.push(cancelFollowUp);
      q.answers.forEach(a => {
        let reactionIndex = 0;
        choices.append(button(fill(a.label), () => {
        cancelFollowUp();
        if (q.finalRound) {
          if (wonFinal) return;
          if (a.winner) {
            wonFinal = true;
            let soundFinished = false, effectsFinished = false;
            const openNextChapter = () => { if (soundFinished && effectsFinished) go(6); };
            finalAudio.play('win', () => { soundFinished = true; openNextChapter(); });
            const celebrationTimer = setTimeout(() => { effectsFinished = true; openNextChapter(); }, 5600);
            cleanups.push(() => clearTimeout(celebrationTimer));
            choices.hidden = true;
            celebrateRupees(response, a);
            advance.hidden = true;
            document.getElementById('navigation').hidden = true;
          } else {
            finalAudio.play('alternate');
            response.textContent = a.reaction;
            response.hidden = false;
          }
          return;
        }
        if (a.stayOnQuestion) {
          response.textContent = fill(a.reactions[reactionIndex % a.reactions.length]);
          reactionIndex++;
          response.hidden = false;
          return;
        }
        /* She has asked for space. Pushing a Next button at her after that
           would make the question decorative, so the only thing offered is a
           way back to the choices. */
        if (a.offerChange) {
          response.textContent = fill(a.reaction);
          response.hidden = false;
          choices.hidden = true;
          advance.hidden = true;
          if (!card.querySelector('.change-answer')) {
            const change = button(fill(C.questionsIntro.changeLabel), () => render());
            change.className = 'change-answer';
            card.append(change);
          }
          return;
        }
        if (q.playfulNo) {
          choices.hidden = true;
          celebrateYes(response, q, a);
        } else {
          response.textContent = fill(a.reaction); response.hidden = false;
        }
        if (a.followUp) {
          followUpTimer = setTimeout(() => {
            response.append(el('p', fill(a.followUp), 'answer-followup'));
            followUpTimer = null;
          }, a.followUpDelay || 8000);
        }
        advance.hidden = false;
      }, q.playfulNo || (q.stationaryChoices && !a.stayOnQuestion)));
      });
      if (q.playfulNo) addPlayfulNo(choices, choices.firstChild, response, q);
      card.append(choices, response, advance);
      if (finalAudio) finalAudio.play('intro');
    }
  } else if (scene === 2) {
    /* Six things face down. Turning them over herself paces the reading: six
       paragraphs dropped on one screen would be skimmed, six cards are not. */
    const card = el('div', undefined, 'sorry-card cards-card');
    card.append(el('h1', fill(C.cards.heading), 'question-title'),
                el('p', fill(C.cards.hint), 'question-subtext'));
    const grid = el('div', undefined, 'reveal-grid');
    /* Straight to the letter. The cards are already the build-up, so the
       "last screen, I promise" beat in between just adds a tap. */
    const onward = button(fill(C.cards.done), () => go(hasGallery() ? 6 : 10), true);
    onward.hidden = true;
    /* One at a time. Six cards lying open at once turn into a wall of text
       again, which is the thing the cards exist to avoid. */
    let openTile = null;
    const read = new Set();
    const close = (tile) => {
      tile.classList.remove('is-open');
      tile.setAttribute('aria-expanded', 'false');
      openTile = null;
      grid.classList.remove('has-open');
    };
    C.cards.items.forEach((item, index) => {
      const tile = el('button', undefined, 'reveal-tile');
      tile.type = 'button';
      tile.setAttribute('aria-expanded', 'false');
      const inner = el('span', undefined, 'reveal-inner');
      const front = el('span', undefined, 'reveal-front');
      front.append(el('span', '♥', 'reveal-heart'), el('span', 'kholo', 'reveal-tap'));
      front.setAttribute('aria-hidden', 'true');
      /* The back is left empty until it is turned. Hiding it with CSS alone
         still leaves the words in the page: they can be selected, copied, read
         out by a screen reader, and they appear in full on any browser that
         does not do 3D transforms. */
      const back = el('span', undefined, 'reveal-back');
      tile.setAttribute('aria-label', `Baat ${index + 1}`);
      inner.append(front, back);
      tile.append(inner);
      tile.addEventListener('click', () => {
        if (tile.classList.contains('is-open')) { close(tile); return; }
        if (openTile) close(openTile);
        tile.classList.add('is-open');
        tile.setAttribute('aria-expanded', 'true');
        back.textContent = fill(item);
        tile.setAttribute('aria-label', fill(item));
        openTile = tile;
        grid.classList.add('has-open');
        /* Once she has seen a card it keeps a quieter face, so she can tell
           at a glance which ones are still waiting. */
        tile.classList.add('is-read');
        read.add(index);
        if (read.size === C.cards.items.length) onward.hidden = false;
      });
      grid.append(tile);
    });
    card.append(grid, onward);
    wrap.append(card);
  } else if (scene === 6) {
    document.getElementById('navigation').hidden = true;
    wrap.classList.add('chapter-teaser');
    wrap.append(el('div', '✦', 'chapter-sparkle'), el('h1', fill(C.gallery.teaser)));
    actions(wrap, button(fill(C.gallery.invitation), () => {
      if (!C.gallery.photos.length || (!C.gallery.audioSrc && !C.gallery.youtube)) {
        if (!wrap.querySelector('p')) wrap.append(el('p', 'The photos and music will be added here.'));
        return;
      }
      window.SmileGallery.prepare(C.gallery);
      go(7);
    }, true));
  } else if (scene === 7 || scene === 8) {
    document.getElementById('navigation').hidden = true;
    wrap.classList.add('gallery-introduction');
    if (scene === 7) {
      wrap.append(el('h1', fill(C.gallery.memory ? C.gallery.memoryTitle || 'I remembered.' : 'I remembered.')), el('p', fill(C.gallery.memory), 'memory-message'));
    } else {
      wrap.append(el('h1', fill(C.gallery.reveal)), el('p', fill(C.gallery.revealNote), 'gallery-dedication'));
    }
    const nextChapter = setTimeout(() => go(scene === 7 ? 8 : 9), scene === 7 ? 4500 : 3500);
    cleanups.push(() => clearTimeout(nextChapter));
  } else if (scene === 9) {
    document.getElementById('navigation').hidden = true;
    wrap.classList.add('photo-chapter');
    wrap.append(el('h1', fill(C.gallery.chapterTitle || 'A whole gallery, just for you.')));
    cleanups.push(window.SmileGallery.show(wrap, C.gallery, () => go(11)));
  } else if (scene === 11) {
    document.getElementById('navigation').hidden = true;
    wrap.classList.add('end-screen');
    wrap.append(el('h1', fill(C.finale.prompt)));
    const finaleAction = el('div', undefined, 'actions finale-actions');
    finaleAction.append(button(fill(C.finale.button), () => go(10), true));
    wrap.append(finaleAction);
  } else if (scene === 12) {
    document.getElementById('navigation').hidden = true;
    wrap.classList.add('end-screen');
    const song = C.finale.song;
    if (!song || !song.src) {
      wrap.append(el('h1', fill(C.finale.welcome)), el('p', fill(C.finale.closingHint), 'closing-hint'));
    } else {
      wrap.classList.add('song-screen');
      wrap.append(el('h1', fill(song.heading)));
      const notes = el('div', undefined, 'song-notes');
      notes.setAttribute('aria-hidden', 'true');
      ['🎵', '🤍', '🎶', '🌸', '🎵', '💗', '🎶', '🤍', '🎵'].forEach((glyph, i) => {
        const note = el('span', glyph, 'song-note');
        note.style.left = `${6 + i * 11}%`;
        note.style.animationDelay = `${i * 0.7}s`;
        note.style.fontSize = `${18 + (i % 3) * 8}px`;
        notes.append(note);
      });
      const thanks = el('p', fill(song.thanks || C.finale.welcome), 'song-thanks');
      thanks.hidden = true;
      const hint = el('p', fill(C.finale.closingHint), 'closing-hint');
      hint.hidden = true;
      const volumeHint = el('p', fill(song.volumeHint || ''), 'song-hint');
      volumeHint.hidden = !song.volumeHint;
      const trouble = el('p', fill(song.failed || ''), 'song-trouble');
      trouble.hidden = true;
      const play = button(fill(song.button), start, true);
      function start() {
        play.hidden = true;
        volumeHint.hidden = true;
        trouble.hidden = true;
        wrap.classList.add('is-playing');
        /* Kept in the page, with no controls, so it dies with the screen.
           A retry starts clean rather than stacking a second track on top. */
        wrap.querySelectorAll('audio').forEach(old => { old.pause(); old.remove(); });
        const audio = el('audio');
        audio.src = song.src;
        audio.preload = 'auto';
        audio.loop = !!song.loop;
        wrap.append(audio);
        /* Coming in at full volume straight after a letter is jarring, so it
           lifts over the first second and a half. */
        audio.volume = 0;
        audio.play().catch(() => {});
        const peak = 0.9;
        const fade = setInterval(() => {
          audio.volume = Math.min(peak, audio.volume + 0.06);
          if (audio.volume >= peak) clearInterval(fade);
        }, 100);
        /* The clip is cut mid-song, so it is faded out over the last three
           seconds rather than stopping dead or slamming back to the start. */
        audio.addEventListener('timeupdate', () => {
          const left = audio.duration - audio.currentTime;
          if (left <= 3) audio.volume = Math.max(0, peak * (left / 3));
        });
        /* Whatever happens to the audio, the thank you still arrives. */
        const reveal = setTimeout(() => { thanks.hidden = false; }, 1400);
        const closing = setTimeout(() => { hint.hidden = false; }, 9000);
        /* If the browser refused to play, say so and give the button back
           instead of leaving her watching a silent animation. This cannot
           detect a phone turned down - only playback that never started. */
        const check = setTimeout(() => {
          if (audio.currentTime > 0.2 && !audio.paused) return;
          trouble.hidden = false;
          play.textContent = fill(song.retry || song.button);
          play.hidden = false;
        }, 1500);
        cleanups.push(() => {
          clearInterval(fade); clearTimeout(reveal); clearTimeout(closing); clearTimeout(check);
          audio.pause();
        });
      }
      wrap.append(notes, volumeHint, play, trouble, thanks, hint);
    }
  } else if (scene === 10) {
    document.getElementById('navigation').hidden = true;
    wrap.classList.add('finale-chapter');
    const flowers = el('div', undefined, 'finale-flowers');
    flowers.setAttribute('aria-hidden', 'true');
    ['🌷', '🌸', '🌼', '🌷'].forEach((flower, index) => {
      const petal = el('span', flower, `finale-flower flower-${index}`);
      flowers.append(petal);
    });
    const letter = el('article', undefined, 'finale-letter');
    const seal = el('div', '💌', 'finale-seal'); seal.setAttribute('aria-hidden', 'true');
    letter.append(seal, el('h1', fill(C.finale.title)));
    const thankYou = el('div', undefined, 'actions finale-actions');
    const thanksButton = button(fill(C.finale.thanks), () => go(12), true);
    thankYou.append(thanksButton);
    if (C.finale.message.length && C.finale.paced) {
      /* She hates long messages, and a long message is exactly what this is.
         So it arrives one short paragraph at a time: nothing on screen is ever
         more than a few lines, and she decides when the next bit comes. */
      const page = el('p', undefined, 'finale-page');
      const dots = el('div', undefined, 'letter-dots');
      dots.setAttribute('aria-hidden', 'true');
      C.finale.message.forEach(() => dots.append(el('span', undefined, 'letter-dot')));
      const signature = el('p', fill(C.finale.signature || 'With love, {from}'), 'signature');
      signature.hidden = true;
      const more = button(fill(C.finale.moreLabel || 'aur…'), () => show(index + 1));
      more.className = 'letter-more';
      let index = -1;
      function show(next) {
        index = next;
        const paragraph = C.finale.message[index];
        const verse = typeof paragraph === 'object' && paragraph.verse;
        page.textContent = fill(typeof paragraph === 'string' ? paragraph : paragraph.text);
        page.className = verse ? 'finale-page finale-verse' : 'finale-page';
        /* Restart the fade so every paragraph arrives, rather than swapping. */
        page.style.animation = 'none';
        void page.offsetWidth;
        page.style.animation = '';
        [...dots.children].forEach((dot, i) => dot.classList.toggle('is-done', i <= index));
        const last = index === C.finale.message.length - 1;
        more.hidden = last;
        signature.hidden = !last;
        thanksButton.hidden = !last;
        if (index > 0) page.focus();
      }
      page.tabIndex = -1;
      letter.append(page, signature, dots, more);
      show(0);
    } else if (C.finale.message.length) {
      C.finale.message.forEach(paragraph => {
        const text = fill(typeof paragraph === 'string' ? paragraph : paragraph.text);
        const verse = typeof paragraph === 'object' && paragraph.verse;
        letter.append(el('p', text, verse ? 'finale-verse' : undefined));
      });
      letter.append(el('p', fill(C.finale.signature || 'With love, {from}'), 'signature'));
    } else {
      // Local draft only: the finale is not published until his message arrives.
      letter.append(el('p', 'Your message will go here.', 'finale-placeholder'));
    }
    const bunny = el('div', '🐰 🌷', 'finale-bunny'); bunny.setAttribute('aria-hidden', 'true');
    letter.append(bunny);
    wrap.append(flowers, letter, thankYou);
  }
  app.append(wrap); const heading = app.querySelector('h1'); heading.tabIndex=-1; heading.focus({preventScroll:true}); window.scrollTo(0,0);
}
document.getElementById('back').addEventListener('click',()=>{const previous=history.pop(); if(previous){scene=previous.scene;question=previous.question;render();}});
render();

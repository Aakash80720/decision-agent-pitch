// The whole film is one GSAP timeline. render.mjs moves it frame by frame with window.seek(seconds).
import { gsap } from 'gsap';
import { FOLDERS, MESSAGES } from '../src/content/content.js';

const $ = selector => document.querySelector(selector);
const film = gsap.timeline({ paused: true });
$('#end b').textContent = import.meta.env.VITE_BRAND;

function shot(id, start, end, { fade = 1.2, zoom = 1.06 } = {}) {
  film.fromTo(id, { autoAlpha: 0 }, { autoAlpha: 1, duration: fade, ease: 'sine.inOut' }, start);
  const photo = $(`${id} > img`);
  if (photo) film.fromTo([photo, `${id} .labels`].filter(x => typeof x !== 'string' || $(x)), { scale: 1 }, { scale: zoom, duration: end - start + fade, ease: 'none' }, start);
}

function caption(text, start, end) {
  const line = document.createElement('p');
  line.textContent = text;
  $('#captions').append(line);
  film.fromTo(line, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, start)
    .to(line, { opacity: 0, duration: 0.5 }, end - 0.5);
}

function label(shotId, text, x, y, stem, at, yours) {
  const tag = document.createElement('span');
  tag.textContent = text;
  tag.className = yours ? 'yours' : '';
  Object.assign(tag.style, { left: `${x * 100}%`, top: `calc(${y * 100}% - ${stem}px)` });
  tag.style.setProperty('--stem', `${stem}px`);
  $(`${shotId} .labels`).append(tag);
  film.fromTo(tag, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, at);
}

// 1. The table in the morning
shot('#s1', 0, 7, { fade: 0.9 });
caption('Every business runs on what its people know.', 0.8, 3.9);
caption('Most of it is lying on a table somewhere.', 4, 7);

// 2. Understand
shot('#s2', 6.9, 13);
caption('First, we understand how you work.', 7.9, 13.1);
label('#s2', 'What comes in', 0.53, 0.50, 120, 9);
label('#s2', 'Who handles it', 0.75, 0.53, 150, 9.6);
label('#s2', 'What only you decide', 0.44, 0.61, 160, 10.2, true);

// 3. Fit the blocks
shot('#s3', 13, 20);
caption('Then we fit blocks we have already built.', 14, 20.1);
label('#s3', 'Connect', 0.366, 0.545, 90, 15);
label('#s3', 'Knowledge', 0.452, 0.44, 90, 15.4);
label('#s3', 'Decide', 0.56, 0.60, 240, 15.8);
label('#s3', 'Your say', 0.635, 0.53, 80, 16.6, true);
label('#s3', 'Check', 0.77, 0.60, 150, 16.2);

// 4. The first build: three messages into three folders
shot('#s4', 20, 31.4, { fade: 0.8 });
const boxes = {};
for (const [id, name] of Object.entries(FOLDERS)) {
  const box = document.createElement('div');
  box.className = `box ${id}`;
  box.innerHTML = `<div class="back"></div><div class="slot"></div><div class="front"><b>${name}</b><span>0</span></div>`;
  $('#s4 .boxes').append(box);
  boxes[id] = box;
}
function paper(message) {
  const sheet = document.createElement('article');
  sheet.className = 'paper';
  const [before, marked, after] = message.text.split('*');
  sheet.innerHTML = '<p class="from"></p><p><span></span><mark></mark><span></span></p>';
  sheet.querySelector('.from').textContent = `${message.from}, ${message.role.toLowerCase()}`;
  const parts = sheet.lastChild.children;
  [parts[0].textContent, parts[1].textContent, parts[2].textContent] = [before, marked, after];
  return sheet;
}
const STORY = [
  [MESSAGES[1], 'A known question gets a draft reply.'],
  [MESSAGES[2], 'Work goes to the person who handles it.'],
  [MESSAGES[0], 'Anything risky goes straight to the owner.']
];
await document.fonts.ready;
STORY.forEach(([message, line], i) => {
  const at = 21.1 + i * 3.3;
  const waiting = paper(message);
  $('#s4 .desk').append(waiting);
  const filed = paper(message);
  const box = boxes[message.goes];
  box.querySelector('.slot').append(filed);
  const from = waiting.getBoundingClientRect();
  const to = filed.getBoundingClientRect();
  film.fromTo(waiting, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, at)
    .set(waiting, { opacity: 0 }, at + 1.4)
    .fromTo(filed, { opacity: 0 }, { opacity: 1, duration: 0.01 }, at + 1.4)
    .to(box.querySelector('.front'), { rotateX: -32, duration: 0.35, ease: 'power2.out' }, at + 1.35)
    .fromTo(filed, { x: from.left - to.left, y: from.top - to.top, scale: from.width / to.width }, { x: 0, y: 0, scale: 1, duration: 0.9, ease: 'power3.inOut' }, at + 1.4)
    .to(box.querySelector('.front'), { rotateX: 0, duration: 0.4, ease: 'power2.inOut' }, at + 2.15)
    .set(box.querySelector('.front span'), { textContent: 1 }, at + 2.4);
  const words = document.createElement('p');
  words.textContent = line;
  $('#s4 .lines').append(words);
  film.fromTo(words, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at + 1.5);
  if (i < STORY.length - 1) film.to(words, { opacity: 0, duration: 0.3 }, at + 3.2);
});

// 5. Five working days
shot('#s5', 31.4, 35.4, { fade: 0.8 });
film.fromTo('#s5 li', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.28, ease: 'power2.out' }, 32);

// 6. Evening
shot('#s6', 35.6, 43);
caption('And it runs your way.', 36.8, 39.6);
film.fromTo('#end', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 39.8);

export const LENGTH = 43;
await Promise.all([...document.images].map(image => image.decode()));
window.seek = seconds => { film.seek(seconds, false); }; // returns nothing: a GSAP timeline would be awaited like a promise
window.seek(0);
window.filmLength = LENGTH;
if (new URLSearchParams(location.search).has('play')) film.play(0);

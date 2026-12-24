// The whole film is one GSAP timeline. render.mjs moves it frame by frame with window.seek(seconds).
// The desk is three Higgsfield clips. render.mjs unpacks them into pictures first, so every frame is exact.
import { gsap } from 'gsap';
import { FOLDERS, MESSAGES } from '../src/content/content.js';

export const LENGTH = 49;
const CLIPS = [ // when each clip starts to move; before and after that it holds still
  { name: '1-sort', from: 0, moves: 2.6 },
  { name: '2-fit', from: 12.4, moves: 12.6 },
  { name: '3-evening', from: 30, moves: 38.2 }
];
const RATE = 25;
const MIX = 0.4; // seconds to blend from one clip into the next

const $ = selector => document.querySelector(selector);
const film = gsap.timeline({ paused: true });
$('#end b').textContent = import.meta.env.VITE_BRAND;

/* ---------- words ---------- */
function caption(text, start, end) {
  const line = document.createElement('p');
  line.textContent = text;
  $('#captions').append(line);
  film.fromTo(line, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, start)
    .to(line, { opacity: 0, duration: 0.5 }, end - 0.5);
}

function label(group, text, x, y, stem, at, yours) {
  const tag = document.createElement('span');
  tag.textContent = text;
  tag.className = yours ? 'yours' : '';
  Object.assign(tag.style, { left: `${x * 100}%`, top: `calc(${y * 100}% - ${stem}px)` });
  tag.style.setProperty('--stem', `${stem}px`);
  $(group).append(tag);
  film.fromTo(tag, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, at);
}

caption('You have the business.', 0.6, 3.4);
caption('And a head full of what it needs.', 3.5, 6.6);

caption('We study how you work.', 7.2, 13.4);
label('#study', 'What comes in', 0.62, 0.49, 98, 9.2);
label('#study', 'Who handles it', 0.78, 0.51, 118, 9.7);
label('#study', 'What only you decide', 0.44, 0.58, 195, 10.2, true);
film.to('#study', { opacity: 0, duration: 0.4 }, 12.2);

caption('Then we fit the setup we already have.', 13.9, 22.6);
label('#fit', 'Connect', 0.366, 0.515, 80, 18.8);
label('#fit', 'Knowledge', 0.452, 0.44, 90, 19.2);
label('#fit', 'Decide', 0.56, 0.55, 186, 19.6);
label('#fit', 'Check', 0.77, 0.57, 118, 20);
label('#fit', 'Your say', 0.635, 0.49, 76, 20.4, true);
film.set('#fit', { opacity: 0 }, 25);

caption('We work for you.', 39.6, 43.6);
film.fromTo('#end', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 44);

/* ---------- a very slow push over each stretch of the desk ---------- */
film.fromTo('#desk', { scale: 1 }, { scale: 1.05, duration: 23, ease: 'none' }, 0)
  .fromTo('#desk', { scale: 1 }, { scale: 1.04, duration: LENGTH - 37, ease: 'none', immediateRender: false }, 37);

/* ---------- the first build: three messages into three folders ---------- */
const paperwork = (id, start, end) => film
  .fromTo(id, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: 'sine.inOut' }, start)
  .to(id, { autoAlpha: 0, duration: 0.9, ease: 'sine.inOut' }, end);
paperwork('#build', 22.6, 34);
const boxes = {};
for (const [id, { name, levels }] of Object.entries(FOLDERS)) {
  const box = document.createElement('div');
  box.className = `box ${id}`;
  box.innerHTML = `<div class="back"></div><div class="slot"></div><div class="front"><b>${name}</b><i>${levels}</i><span>0</span></div>`;
  $('#build .boxes').append(box);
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
  [MESSAGES[1], 'A known question gets a drafted reply.'],
  [MESSAGES[2], 'Work goes to the person who handles it.'],
  [MESSAGES[0], 'Anything serious goes straight to the owner.']
];
await document.fonts.ready;
STORY.forEach(([message, line], i) => {
  const at = 23.5 + i * 3.1;
  const waiting = paper(message);
  $('#build .desk').append(waiting);
  const filed = paper(message);
  const box = boxes[message.goes];
  box.querySelector('.slot').append(filed);
  const from = waiting.getBoundingClientRect();
  const to = filed.getBoundingClientRect();
  waiting.style.height = `${to.height * from.width / to.width}px`; // same shape, so the swap does not show
  film.fromTo(waiting, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, at)
    .set(waiting, { opacity: 0 }, at + 1.4)
    .fromTo(filed, { opacity: 0 }, { opacity: 1, duration: 0.01 }, at + 1.4)
    .to(box.querySelector('.front'), { rotateX: -32, duration: 0.35, ease: 'power2.out' }, at + 1.35)
    .fromTo(filed, { x: from.left - to.left, y: from.top - to.top, scale: from.width / to.width }, { x: 0, y: 0, scale: 1, duration: 0.9, ease: 'power3.inOut' }, at + 1.4)
    .to(box.querySelector('.front'), { rotateX: 0, duration: 0.4, ease: 'power2.inOut' }, at + 2.15)
    .set(box.querySelector('.front span'), { textContent: 1 }, at + 2.4);
  const words = document.createElement('p');
  words.textContent = line;
  $('#build .lines').append(words);
  film.fromTo(words, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at + 1.5);
  if (i < STORY.length - 1) film.to(words, { opacity: 0, duration: 0.3 }, at + 3);
});

/* ---------- the five levels ---------- */
paperwork('#levels', 33, 37.8);
film.fromTo('#levels li', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.3, ease: 'power2.out' }, 33.5);

/* ---------- the desk, one exact picture at a time ---------- */
async function show(image, clip, seconds) {
  const frame = Math.min(clip.frames, Math.max(1, Math.round((seconds - clip.moves) * RATE) + 1));
  const source = `/.film-frames/${clip.name}/${String(frame).padStart(4, '0')}.jpg`;
  if (image.getAttribute('src') !== source) {
    image.src = source;
    await image.decode();
  }
}
const counts = await (await fetch('/.film-frames/clips.json')).json();
for (const clip of CLIPS) clip.frames = counts[clip.name];

window.seek = async seconds => {
  film.seek(seconds, false);
  const now = CLIPS.findLastIndex(clip => clip.from <= seconds);
  const blend = Math.min(1, (seconds - CLIPS[now].from) / MIX);
  await show($('#over'), CLIPS[now], seconds);
  if (now && blend < 1) await show($('#under'), CLIPS[now - 1], seconds);
  $('#over').style.opacity = now ? blend : 1;
};
await window.seek(0);
window.filmLength = LENGTH;

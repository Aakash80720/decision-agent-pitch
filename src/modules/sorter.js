// The first build, shown as folders: one message at a time goes into the folder it belongs to.
import { gsap } from 'gsap';
import { FOLDERS, MESSAGES } from '../content/content.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function fill(paper, message, marked) {
  paper.replaceChildren();
  const from = document.createElement('p');
  from.className = 'from';
  from.textContent = `${message.from}, ${message.role.toLowerCase()}`;
  const text = document.createElement('p');
  message.text.split('*').forEach((part, i) => {
    const node = document.createElement(i % 2 && marked ? 'mark' : 'span');
    node.textContent = part;
    text.append(node);
  });
  paper.append(from, text);
}

export function startSorter() {
  const paper = document.getElementById('paper');
  const button = document.getElementById('sort');
  const reason = document.getElementById('reason');
  const count = document.getElementById('sort-count');
  const boxes = {};

  for (const [id, { name, levels }] of Object.entries(FOLDERS)) {
    const box = document.createElement('div');
    box.className = `box ${id}`;
    box.innerHTML = '<div class="back"></div><div class="slot"></div><div class="front"><b></b><i></i><span>0</span></div>';
    box.querySelector('b').textContent = name;
    box.querySelector('i').textContent = levels;
    document.getElementById('boxes').append(box);
    boxes[id] = { box, slot: box.querySelector('.slot'), front: box.querySelector('.front'), total: box.querySelector('span'), n: 0 };
  }

  let at = 0;
  let sorted = false;

  function lay() {
    sorted = false;
    fill(paper, MESSAGES[at], false);
    count.textContent = `Message ${at + 1} of ${MESSAGES.length}`;
    button.textContent = 'Sort this message';
    paper.style.visibility = '';
    if (!calm()) gsap.fromTo(paper, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
  }

  function sort() {
    sorted = true;
    const message = MESSAGES[at];
    const target = boxes[message.goes];
    const copy = document.createElement('article');
    copy.className = 'paper filed';
    fill(copy, message, true);
    target.slot.replaceChildren(copy);
    paper.style.visibility = 'hidden';

    const done = () => {
      target.total.textContent = ++target.n;
      reason.innerHTML = '<b></b><span></span>';
      reason.firstChild.textContent = `${message.level}. ${FOLDERS[message.goes].name}`;
      reason.lastChild.textContent = message.why;
      reason.className = `reason ${message.goes}`;
      at = (at + 1) % MESSAGES.length;
      button.textContent = at ? 'Next message' : 'Start again';
      button.disabled = false;
    };
    if (calm()) return done();

    button.disabled = true;
    const from = paper.getBoundingClientRect();
    const to = copy.getBoundingClientRect();
    gsap.timeline({ onComplete: done })
      .to(target.front, { rotateX: -32, duration: 0.35, ease: 'power2.out' }, 0)
      .from(copy, { x: from.left - to.left, y: from.top - to.top, scale: from.width / to.width, duration: 0.85, ease: 'power3.inOut' }, 0.05)
      .to(target.front, { rotateX: 0, duration: 0.4, ease: 'power2.inOut' }, 0.8);
  }

  button.addEventListener('click', () => {
    if (!sorted) return sort();
    if (at === 0) for (const box of Object.values(boxes)) {
      box.total.textContent = box.n = 0;
      box.slot.replaceChildren();
    }
    lay();
  });
  lay();
}

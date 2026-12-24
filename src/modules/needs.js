// "What keeps getting stuck?" Choosing a problem moves the blocks that solve it into place.
import { gsap } from 'gsap';
import { BLOCKS, NEEDS } from '../content/content.js';

const NS = 'http://www.w3.org/2000/svg';
const UNIT = 78;
const flat = (x, y, z) => [(x - y) * 0.866 * UNIT, (x + y) * 0.5 * UNIT - z * UNIT * 0.82];

function shade(hex, amount) {
  const mix = amount < 0 ? 0 : 255;
  const part = i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - Math.abs(amount)) + mix * Math.abs(amount));
  return `rgb(${part(1)} ${part(3)} ${part(5)})`;
}

function drawBlock(block) {
  const group = document.createElementNS(NS, 'g');
  const [w, d, h] = block.size;
  const faces = [
    [[[0, d, 0], [w, d, 0], [w, d, h], [0, d, h]], shade(block.colour, -0.14)],
    [[[w, 0, 0], [w, d, 0], [w, d, h], [w, 0, h]], shade(block.colour, -0.32)],
    [[[0, 0, h], [w, 0, h], [w, d, h], [0, d, h]], shade(block.colour, 0.16)]
  ];
  const shadow = document.createElementNS(NS, 'polygon');
  shadow.setAttribute('points', [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]].map(p => {
    const [x, y] = flat(...p);
    return `${x + 12},${y + 14}`;
  }).join(' '));
  shadow.setAttribute('fill', '#0b2238');
  shadow.setAttribute('opacity', '.13');
  group.append(shadow);
  for (const [points, fill] of faces) {
    const face = document.createElementNS(NS, 'polygon');
    face.setAttribute('points', points.map(p => flat(...p).join()).join(' '));
    face.setAttribute('fill', fill);
    group.append(face);
  }
  return group;
}

export function startNeeds() {
  const list = document.getElementById('need-list');
  const build = document.getElementById('build');
  const names = document.getElementById('block-list');

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-250 -190 560 420');
  build.append(svg);
  const drawn = {};
  // Draw from the back of the floor plan to the front.
  for (const id of ['connect', 'know', 'check', 'decide', 'review']) svg.append(drawn[id] = drawBlock(BLOCKS[id]));

  const rows = {};
  for (const [id, block] of Object.entries(BLOCKS)) {
    const row = document.createElement('li');
    row.innerHTML = `<i style="background:${block.colour}"></i><b></b><span></span>`;
    row.querySelector('b').textContent = block.name;
    row.querySelector('span').textContent = block.does;
    names.append(rows[id] = row);
  }

  function show(need, duration = 0.9) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) duration = 0;
    Object.entries(BLOCKS).forEach(([id, block], i) => {
      const used = need.blocks.includes(id);
      const away = block.home;
      const [x, y] = flat(block.at[0] + (used ? 0 : away[0] * 0.55), block.at[1] + (used ? 0 : away[1] * 0.55), 0);
      gsap.to(drawn[id], { x, y, opacity: used ? 1 : 0.2, duration, delay: duration && i * 0.05, ease: 'power3.inOut', overwrite: true });
      rows[id].classList.toggle('off', !used);
    });
  }

  NEEDS.forEach((need, i) => {
    const label = document.createElement('label');
    label.innerHTML = '<input type="radio" name="need"><span></span>';
    label.querySelector('span').textContent = need.label;
    const input = label.querySelector('input');
    input.checked = i === 0;
    input.addEventListener('change', () => show(need));
    list.append(label);
  });
  show(NEEDS[0], 0);
}

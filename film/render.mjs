// npm run film            -> public/film/story.mp4
// npm run film -- 12 30   -> stills at 12 s and 30 s in film/out/, to check a moment without rendering everything
// Needs ffmpeg and Chrome. Set CHROME to the browser's path if it is not found by itself.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const FPS = 25;
const FRAMES = '.film-frames';
const FILM = 'public/film';
const stills = process.argv.slice(2).map(Number);

const ffmpeg = (...args) => new Promise((resolve, reject) => spawn('ffmpeg', ['-v', 'error', '-y', ...args.map(String)], { stdio: 'inherit' })
  .on('error', reject).on('exit', code => code ? reject(new Error(`ffmpeg stopped with ${code}`)) : resolve()));

// 1. Unpack the clips
await rm(FRAMES, { recursive: true, force: true });
const counts = {};
await Promise.all((await readdir('film/clips')).filter(f => f.endsWith('.mp4')).map(async file => {
  const name = file.replace('.mp4', '');
  await mkdir(`${FRAMES}/${name}`, { recursive: true });
  await ffmpeg('-i', `film/clips/${file}`, '-q:v', 2, `${FRAMES}/${name}/%04d.jpg`);
  counts[name] = (await readdir(`${FRAMES}/${name}`)).length;
}));
await writeFile(`${FRAMES}/clips.json`, JSON.stringify(counts));

// 2. Draw the frames
const server = await createServer({ server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });

async function open() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', error => { console.error(error); process.exit(1); });
  await page.goto('http://localhost:5199/film/index.html');
  await page.waitForFunction(() => window.filmLength);
  return page;
}
async function frame(page, seconds, path) {
  await page.evaluate(s => window.seek(s), seconds);
  await page.screenshot({ path, type: 'jpeg', quality: 93 });
}

const first = await open();
if (stills.length) {
  await mkdir('film/out', { recursive: true });
  for (const second of stills) await frame(first, second, `film/out/still-${second}.jpg`);
} else {
  await mkdir(`${FRAMES}/film`);
  await mkdir(FILM, { recursive: true });
  const length = await first.evaluate(() => window.filmLength);
  const total = Math.round(length * FPS);
  const pages = [first, ...await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) - 1 }, open))];
  let next = 0;
  await Promise.all(pages.map(async page => {
    while (next < total) {
      const n = next++;
      await frame(page, n / FPS, `${FRAMES}/film/${String(n).padStart(5, '0')}.jpg`);
    }
  }));

  // 3. Join them with the music. Its first 14 seconds are very quiet, so they are lifted a little.
  await ffmpeg('-framerate', FPS, '-i', `${FRAMES}/film/%05d.jpg`, '-i', 'film/music.mp3', '-t', length,
    '-af', `volume='2.2-1.2*clip((t-12.5)/1.5,0,1)':eval=frame,afade=t=out:st=${length - 2.5}:d=2.5`, '-ar', 48000, '-c:a', 'aac', '-b:a', '160k',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', 21, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${FILM}/story.mp4`);
  console.log(`made ${FILM}/story.mp4, ${total} frames`);
}
await browser.close();
await server.close();

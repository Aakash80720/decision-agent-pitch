// npm run film            -> film/out/story.mp4
// npm run film -- 12 30   -> stills at 12 s and 30 s, to check a moment without rendering everything
// Needs ffmpeg and Chrome. Set CHROME to the browser's path if it is not found by itself.
import { mkdir, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const FPS = 24;
const OUT = 'film/out';
const FRAMES = '.film-frames';
const stills = process.argv.slice(2).map(Number);

const server = await createServer({ server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });

async function open() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', error => { throw error; });
  await page.goto('http://localhost:5199/film/index.html');
  await page.waitForFunction(() => window.filmLength);
  return page;
}
async function frame(page, seconds, path) {
  await page.evaluate(s => window.seek(s), seconds);
  await page.screenshot({ path, type: 'jpeg', quality: 93 });
}

await mkdir(OUT, { recursive: true });
const first = await open();
if (stills.length) {
  for (const second of stills) await frame(first, second, `${OUT}/still-${second}.jpg`);
} else {
  await rm(FRAMES, { recursive: true, force: true });
  await mkdir(FRAMES);
  const total = Math.round(await first.evaluate(() => window.filmLength) * FPS);
  const pages = [first, ...await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) - 1 }, open))];
  let next = 0;
  await Promise.all(pages.map(async page => {
    while (next < total) {
      const n = next++;
      await frame(page, n / FPS, `${FRAMES}/${String(n).padStart(5, '0')}.jpg`);
    }
  }));
  await new Promise((resolve, reject) => spawn('ffmpeg', ['-v', 'error', '-y', '-framerate', FPS, '-i', `${FRAMES}/%05d.jpg`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${OUT}/story.mp4`],
  { stdio: 'inherit' }).on('exit', code => code ? reject(new Error(`ffmpeg stopped with ${code}`)) : resolve()));
  console.log(`made ${OUT}/story.mp4, ${total} frames`);
}
await browser.close();
await server.close();

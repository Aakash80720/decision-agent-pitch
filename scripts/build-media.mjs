// Turns the master photos in media-src/ into small AVIF and WebP files in src/media/.
// Runs before every dev start and build. Files that are newer than their master are skipped.
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE = 'media-src';
const TARGET = 'src/media';
const WIDE = [1280, 1920, 2560];
const TALL = [720, 1080];
const TALL_CENTRE = 0.56; // where the blocks stand, as a share of the photo's width
const FORMATS = { avif: { quality: 60, effort: 4 }, webp: { quality: 80, effort: 4 } };

const modified = file => stat(file).then(s => s.mtimeMs, () => 0);

async function write(image, name, format, master) {
  const file = path.join(TARGET, `${name}.${format}`);
  if (await modified(file) > await modified(master)) return;
  await image.clone()[format](FORMATS[format]).toFile(file);
  console.log('made', file);
}

await mkdir(TARGET, { recursive: true });
for (const photo of (await readdir(SOURCE)).filter(f => f.endsWith('.jpg'))) {
  const master = path.join(SOURCE, photo);
  const name = photo.replace('.jpg', '');
  const { width, height } = await sharp(master).metadata();
  const tallWidth = Math.round(height * 0.75);
  const crop = { left: Math.round(width * TALL_CENTRE - tallWidth / 2), top: 0, width: tallWidth, height };
  const jobs = [
    ...WIDE.map(w => [sharp(master).resize(w), `${name}-wide-${w}`]),
    ...TALL.map(w => [sharp(master).extract(crop).resize(w), `${name}-tall-${w}`])
  ];
  await Promise.all(jobs.flatMap(([image, out]) => Object.keys(FORMATS).map(f => write(image, out, f, master))));
}
await sharp(path.join(SOURCE, 'scene-1-morning.jpg')).resize(1200, 630).jpeg({ quality: 80 }).toFile('public/share.jpg');

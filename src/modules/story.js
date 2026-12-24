// The photo story: the same desk changes from morning to evening as the page scrolls.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const files = import.meta.glob('../media/scene-[234]-*.{avif,webp}', { eager: true, query: '?url', import: 'default' });
const NAMES = ['scene-2-sorted', 'scene-3-blocks', 'scene-4-evening'];
const TALL = '(max-aspect-ratio: 4/5)';

function picture(name) {
  const set = (shape, format, widths) =>
    widths.map(w => `${files[`../media/${name}-${shape}-${w}.${format}`]} ${w}w`).join(', ');
  const node = document.createElement('picture');
  node.className = 'scene';
  for (const [shape, widths, media] of [['tall', [720, 1080], TALL], ['wide', [1280, 1920, 2560], '']]) {
    for (const format of ['avif', 'webp']) {
      const source = document.createElement('source');
      Object.assign(source, { type: `image/${format}`, media, sizes: '100vw', srcset: set(shape, format, widths) });
      node.append(source);
    }
  }
  const image = new Image();
  image.alt = '';
  image.decoding = 'async';
  image.src = files[`../media/${name}-wide-1920.webp`];
  node.append(image);
  return node;
}

export async function startStory() {
  const stage = document.getElementById('stage');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The first photo comes first. The rest load behind it, and each fades in only once it is decoded.
  await (document.querySelector('.scene img').decode().catch(() => {}));
  const scenes = NAMES.map(picture);
  stage.append(...scenes);

  if (!calm && matchMedia('(pointer: fine)').matches) {
    const lenis = new Lenis({ anchors: true, lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  document.querySelectorAll('[data-scene]').forEach(moment => {
    const scene = scenes[moment.dataset.scene - 1];
    gsap.fromTo(scene, { autoAlpha: 0 }, {
      autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: moment, start: 'top 85%', end: 'top 15%', scrub: calm || 0.5 }
    });
  });

  document.querySelectorAll('[data-moment] .caption').forEach((caption, i) => {
    const moment = caption.parentElement;
    if (i) gsap.fromTo(caption, { opacity: 0 }, {
      opacity: 1, ease: 'none', immediateRender: true,
      scrollTrigger: { trigger: moment, start: 'top 45%', end: 'top 5%', scrub: true }
    });
    gsap.fromTo(caption, { opacity: 1 }, {
      opacity: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: moment, start: 'bottom 98%', end: 'bottom 66%', scrub: true }
    });
  });

  if (calm) return;

  gsap.fromTo(stage, { scale: 1 }, {
    scale: 1.05, ease: 'none',
    scrollTrigger: { trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: 0.5 }
  });

  await document.fonts.ready;
  for (const title of document.querySelectorAll('[data-title]')) {
    SplitText.create(title, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: split => gsap.from(split.lines, {
        yPercent: 100, duration: 0.7, ease: 'power3.out', stagger: 0.08,
        scrollTrigger: { trigger: title, start: 'top 88%', once: true }
      })
    });
  }

  // The levels rise once, one after the other.
  gsap.from('#stairs li', {
    y: 40, opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.12, clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#stairs', start: 'top 80%', once: true }
  });
}

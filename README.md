# Bizzycraft site

The pitch site for Bizzycraft: you have the business, we have the setup. One desk changes from a messy morning to a finished evening as you scroll, and the details follow as a stack of folders. It is a static site: HTML, CSS and plain JavaScript, built with Vite.

## Run it

You need Node 22.12 or later.

```
npm install
npm run dev       # work on it at http://localhost:5173
npm run build     # finished site in dist/
npm run preview   # check the finished site
```

The first run takes under a minute longer, because it makes the small versions of the photos.

## Put it on a VPS

1. Point your domain's A record at the server, and open ports 80 and 443.
2. Install Docker on the server and clone this repository.
3. In the repository's folder, run:

```
DOMAIN=your-domain.com docker compose -f deploy/compose.yml up -d --build
```

Caddy gets the HTTPS certificate by itself and renews it. Run the same command again after each `git pull`.

## Where things are

| Path | What it holds |
| --- | --- |
| `.env` | Name, address, contact and film link. Change the name here and it changes everywhere |
| `index.html` | All page text |
| `src/content/content.js` | Blocks, problems and sample messages |
| `src/modules/` | One file per part: story, folders, needs, sorter, film |
| `src/styles/` | One file per part. Colours and fonts are in `tokens.css` |
| `media-src/` | Master photos. `npm run media` turns them into small AVIF and WebP files |
| `film/` | The film: three moving clips and the music, with words and folders drawn on top as a web page. `npm run film` turns it into `public/film/story.mp4` in about two minutes (needs ffmpeg and Chrome). `npm run film -- 12 30` makes stills at 12 and 30 seconds |
| `deploy/` | Dockerfile, Caddy settings and compose file |

## Rules for changes

- Cyan is what we build, mountain blue is the customer's business, and amber is only for the customer's own decisions.
- One movement at a time, and only when it explains something.
- Nadi Electrical Works and its messages are invented. Keep the label that says so.
- The levels E1 to E5 come after the pilot, so always show them as planned. The pilot has a drafted reply, teams and owners. In the pilot a person sends every reply, so never say that it answers by itself.
- No promised number of days and no prices. The work is priced on its value to each customer.
- Update the footer when the first agent leaves its pilot.

## Credits

[GSAP](https://gsap.com/standard-license) (standard no-charge licence), [Lenis](https://github.com/darkroomengineering/lenis) (MIT), Nunito and Geist Mono (SIL Open Font License). The photos, clips and music were made with Higgsfield (Seedream, MAGI-2 and ElevenLabs Music).

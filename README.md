# A New Beginning | 2027

A personal New Year greeting from Sunil Kumar, built with React, Vite, Tailwind CSS, Framer Motion and Lucide.

## Run it

```sh
npm install
npm run dev
```

`npm run build` writes the finished site to `dist/`, which any static host can serve, at a domain root or in a sub-folder.

## Before you share the link

Every push to `main` deploys to GitHub Pages, with the preview image already set up.

On another host, set `VITE_SITE_URL` to the public address when building (see `.env.example`), so that WhatsApp and other apps can show the preview image. Vercel and Netlify provide the address automatically.

## Where things are

- `src/lib/content.js`: name, wishes and share text
- `src/components/`: one file per section, plus shared pieces
- `src/lib/sky.js`: the fireworks, stars and water (canvas)
- `src/lib/audio.js`: the music, "Auld Lang Syne" (traditional), and firework sounds, synthesised in the browser

Sound never starts on its own, and the site respects the visitor's reduced-motion setting.

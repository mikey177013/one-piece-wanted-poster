# Wanted Poster Studio

A clean, minimal, Vite + React web app to generate One Piece-style wanted posters in your browser. Deployable to Vercel out of the box.

The original Python poster-generation logic (`src/wantedposter/wantedposter.py`) was ported 1:1 to a JavaScript Canvas implementation, so the poster itself looks identical to the original — same template, same fonts (PlayfairDisplay-Bold for the name, Lilly for the bounty), same layout constants, same kerning rules.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Build

```bash
npm run build      # outputs to dist/
npm run preview    # local preview of the prod build
```

## Deploy to Vercel

This repo includes a `vercel.json` with framework set to Vite. Either:

- Push to GitHub and import the repo into Vercel — it will autodetect.
- Or use the CLI: `npx vercel` (and `npx vercel --prod` for production).

`Build Command`: `npm run build` · `Output Directory`: `dist`

## Project layout

```
.
├── index.html                 # Vite entry
├── vite.config.js
├── vercel.json
├── public/
│   ├── favicon.svg
│   └── assets/
│       ├── fonts/             # PlayfairDisplay-Bold.ttf, Lilly__.ttf
│       └── images/            # template.png, textures, stamps, effects
└── src-react/
    ├── main.jsx
    ├── App.jsx
    ├── components/Icons.jsx   # inline SVG icon set (no emojis)
    ├── lib/wantedPoster.js    # JS port of the Python generator
    └── styles/global.css
```

## Credits

Poster template courtesy of [ClayStage](https://claystage.com/one-piece-wanted-poster-template). Original Python library: [`one-piece-wanted-poster`](https://pypi.org/project/one-piece-wanted-poster/).

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Takeout Picker: a PWA for two people who can't decide what to order from Uber Eats.
Rolls a weighted d20 of cuisines, one veto each, then hands off to Uber Eats.

The design, decisions and status live in the xOS wiki, not here:
`..\wiki\projects\takeout-picker\takeout-picker-overview.md` and
`takeout-picker-decisions.md`. Read those first. The parent `..\CLAUDE.md` holds
the hub-wide conventions, including that every design change and learning gets
written back to the wiki.

When this repo is checked out on its own (a cloud session or a Claude Project),
there is no `..\` folder. The same wiki and parent `CLAUDE.md` are in the private
GitHub repo `flexfightmaster/xos-wiki`, at the same paths without the `..\`
prefix. Read them from there. If that repo is not reachable, say so instead of
guessing, and do not copy wiki content into this repo. Wiki updates are made in
`xos-wiki`, not here.

The wiki is the only place for facts, decisions and learnings. In a Claude
Project, never store them in the Project's instructions or memory. If you cannot
push to `xos-wiki`, end the PR description or final report with a
`## For the wiki` section listing them, so a local session can file them. Full
rules: "Claude Projects: one place for facts" in the parent `CLAUDE.md`.

## Commands

```bash
npm run dev        # dev server on http://localhost:5173/takeout-picker/
npm run build      # tsc -b, then vite build to dist/
npm run preview    # serve dist/ to test the built PWA and service worker
npm run lint       # oxlint
npm test           # vitest: roll, filter and night-key logic (src/roll.test.ts)
npm run icons      # regenerate public/icon-*.png from scripts/make-icons.mjs
```

The dev server does not register the service worker; use `npm run preview` to test
install and offline behaviour.

## How it is built

- Vite 8, React 19, TypeScript. `vite-plugin-pwa` generates the manifest and
  service worker (`registerType: 'autoUpdate'`, so an open app picks up a new
  deploy on next load).
- `base` is `/takeout-picker/` because the app is served at
  https://flexfightmaster.github.io/takeout-picker/. Any absolute URL in
  `index.html` or `public/` must carry that prefix.
- Deploy is `.github/workflows/deploy.yml`: every push to `main` builds and
  publishes `dist/` to GitHub Pages. There is no staging; `main` is live.
- `__BUILD_TIME__` is injected by `vite.config.ts` and shown in the UI so the
  phones can confirm which build they have.
- Icons are generated PNGs (no image library; the script writes PNG bytes directly).
  Edit `scripts/make-icons.mjs` and `public/favicon.svg` together to keep them
  matching.
- State is `localStorage` only. No backend, no router, no state library until the
  wiki's decisions page says otherwise.

## Code map

- `src/cuisines.ts`: `Cuisine` type, the 20 default faces with heavy/spicy/cheap
  tags, Uber Eats URL builder.
- `src/roll.ts`: pure logic (filters, `weightOf`, `pickWeighted`, `nightKey`).
  Phase 2 ratings and recency go into `weightOf`. Tests live beside it.
- `src/storage.ts`: `localStorage` load/save (`tp.cuisines.v1`, `tp.tonight.v1`),
  the two people, and the per-night state that resets at 5am.
- `src/App.tsx` (roll screen), `src/Die.tsx` (SVG d20), `src/Editor.tsx` (faces).

## Phase status

Phase 1 (roll, filters, one veto each, Uber Eats hand-off, editable faces) is
built. Phase 2 (ratings, history, recency weighting) is next; see the wiki
overview for the phase table.

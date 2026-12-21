# The Shelf

A personal library for books read and listened to, built as an installable web app for the iPhone.

The plan, decisions and phases are in [PLAN.md](PLAN.md). The mockups are in [design](design).

Current stage: phase 1, a search test page that checks Apple and Open Library for the starting books.

## Working on it

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

Changes to `main` are built and published to GitHub Pages by `.github/workflows/deploy.yml`. Only the built app in `dist` goes online.

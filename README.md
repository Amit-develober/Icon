# Icon — Amit's Developer Portfolio

A personal developer portfolio with a purple → cyan brand system, motion-rich interactions and a fully responsive layout.

**Live site:** https://amit-develober.github.io/Icon/

## Highlights

- Animated preloader with the hexagon mark, custom cursor, and a reactive dot-grid background.
- Hero with line-by-line headline reveal, rotating word, 3D parallax "floating workspace" and magnetic buttons.
- Scrolling skills marquee, 3D-tilt project cards with cursor spotlight and CSS-drawn app mockups.
- About section with a typing terminal, animated counters and a live public-repo count from the GitHub API (with a graceful fallback).
- Contact panel with copy-to-clipboard and toast, live IST clock in the footer.
- Accessible: skip link, keyboard focus states, semantic markup, `prefers-reduced-motion` support, and no custom cursor on touch devices.
- Zero build step and no dependencies — plain HTML, CSS and JavaScript.

## Built with

- HTML
- CSS
- JavaScript (vanilla)

## Project files

- `index.html` — page markup.
- `styles.css` — design system, layout and animations.
- `app.js` — interactions (preloader, cursor, reveals, tilt, terminal, counters, dot grid).
- `icon.svg` — browser favicon.

## Run locally

Open `index.html` directly in a browser, or serve the folder with any static server (e.g. `python3 -m http.server`). Fonts load from Google Fonts; the repo counter uses the public GitHub API and falls back to a cached value if unavailable.

---

Made with curiosity by Amit.

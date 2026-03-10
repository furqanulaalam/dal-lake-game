# Dal Lake Drift

Dal Lake Drift is a lightweight browser game set on Dal Lake in Srinagar, Kashmir. You pilot a shikara across the lake, dodge incoming obstacles, and keep the ride alive for as long as possible. Every obstacle you avoid adds one point, and the pace steadily increases so the run becomes harder the longer you survive.

## Gameplay

- Move the shikara with `WASD` or the arrow keys.
- On touch devices, drag directly on the lake to steer.
- Dodge lotus patches, reed clusters, floating crates, and buoys.
- The game ends immediately on collision.

## Running Locally

This project has no build step or dependencies.

1. Open [index.html](./index.html) directly in a browser, or
2. Serve the folder locally with a static server if you prefer:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project Structure

- [index.html](./index.html): page structure, HUD, overlays, and game layout
- [src/game.js](./src/game.js): canvas rendering, input handling, obstacle spawning, scoring, and difficulty scaling
- [src/styles.css](./src/styles.css): responsive layout and visual styling
- [thoughts/](./thoughts/): per-prompt JSON logs used by this repository

## Notes

- Best score is stored in `localStorage`.
- The game is dependency-free and intended to be easy to open and play.
- The current art style is generated procedurally in canvas rather than using image assets.

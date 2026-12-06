# FortifAI frontend

React + Vite + Tailwind (JavaScript). All data goes through `src/api.js`; all UI text lives in `src/copy.js`.

- `npm install`, then `npm run dev` (serves on `0.0.0.0:5173`, so phones on the same hotspot can open `/play`).
- `USE_MOCK = true` in `src/api.js` reads `public/mock/*.json` (copies of `src/shared/mock/`). Set it to `false` to read the backend on `:8000`.
- Presenter keys: `1`–`8` jump through the demo, `T` switches Night/Day theme.

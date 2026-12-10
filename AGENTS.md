# Portfolio handoff

This repository is Tallal Mohar's personal portfolio. The current direction is a minimal, text-first page with a single interactive ID card. The user prefers restrained motion and generous whitespace. Keep future changes aligned with their latest feedback.

## Current design

- `src/App.tsx` contains the introduction, experience, and selected projects. Tallal is an American with Pakistani roots, born in Santa Clara County and living in Vancouver. His interests include basketball, working out, reading, the Philadelphia 76ers, Chicago Cubs, and Chicago Bears.
- `src/components/IdentityCard.tsx`, `CardEtching.tsx`, `Pine.tsx`, and `src/styles/card.css` implement the card. The current choice is one large fish, a faint pine behind the text, subtle metallic reflection, gentle pointer tilt, and a reverse with location stamps. The flip control appears two seconds after load and plays a synthesized click. Preserve keyboard, touch, and reduced-motion support when editing it. `docs/card-motion.md` contains the interaction research.
- `src/components/Bookshelf.tsx` and `src/data/books.ts` contain the reading shelf, cover assets, quotes, and edition links. The user plans to add personal notes later. Page references belong to the linked editions and may differ from the displayed cover editions.
- The resume link uses `public/Tallal_Mohar_Resume.pdf`, updated from the user's 2027 resume with the final Planview bullet removed. Keep the file and link in sync.
- `src/components/ThemeSwitch.tsx` provides the header theme slider and remembers the selection. Sounds are synthesized in `src/utils/clickSound.ts`.

`DESIGN.md` and the old puzzle components describe an earlier version of the site. They are historical and do not describe the current design. Check the active imports in `src/App.tsx` before reusing them.

## Development

Run `npm ci`, then `npm run dev` for the local server at `http://127.0.0.1:5173/`. Run `npm run build` to type-check and build into `dist/`. The custom esbuild server copies `public/` into `dist/`; a production build rewrites `dist/`, so restart the dev server if the preview behaves unexpectedly after a build.

The GitHub Pages workflow deploys on pushes to `main`. Local edits and commits do not deploy until pushed. The card's final hover effect has not been visually verified in a browser in this session, so inspect the interaction at desktop and mobile sizes when browser access is available.

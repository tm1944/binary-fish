# Design System: Tallal Mohar Portfolio

## 1. Visual Theme & Atmosphere
An editorial art-gallery jigsaw poster brought to life on the web. Density sits at Art Gallery Airy (2/10), variance is Offset Asymmetric (8/10) across a 5x7 die-cut grid, and motion is Slow Tactile Lift (6/10). The mood is quiet, physical, and print-first, like heavy matte rag board photographed under soft overhead gallery lighting.

## 2. Color Palette & Roles
- **Gallery Mat** (#F2F2EF) — Primary viewport background surface
- **Archival Card** (#F9F9F7) — Modal sheet surface fill
- **Cardboard Base** (#F1F2EF) — Resting puzzle piece face with subtle directional gradient (#F6F7F5 to #EAEBE8)
- **Recessed Bed** (#DCDDD8 / #C0C2BC active) — Die-cut socket revealed beneath a lifted puzzle piece
- **Charcoal Ink** (#161718) — Primary typography, ink illustrations, and primary button fill (never pure #000000)
- **Graphite Secondary** (#4C4F52) — Body copy and secondary labels
- **Archival Slate** (#5F6368) — Muted captions, mono coordinates, and category labels (WCAG AA compliant: 5.41:1 on #F2F2EF, 5.79:1 on #F9F9F7)
- **Whisper Hairline** (rgba(22, 23, 24, 0.10)) — Structural borders and dividers
- **Pacific Dusk Accent** (#C99B7C / #7A5449) — Singular warm analog focal accent reserved strictly for the [R3·C4] halftone puzzle piece (saturation below 80%)

## 3. Typography Rules
- **Display & UI Sans:** Plus Jakarta Sans — Tight tracking (-0.025em) on headings, weight-driven hierarchy (500–800), never Inter
- **Editorial Accent Serif:** Instrument Serif Italic — Reserved exclusively for the single italic display word on the Education puzzle piece; banned inside UI sheets and lists
- **Technical Mono:** JetBrains Mono — Coordinates, index numbers, copy controls, and micro metadata
- **Body Reading Measure:** 14px base with 1.7 line-height and max 65ch line length inside sheets
- **Print Resume:** Plus Jakarta Sans with Charcoal Ink (#161718) — no generic Georgia or Times New Roman fallbacks

## 4. Component Stylings
- **Puzzle Pieces:** 5x7 rectangular interlocking die-cut pieces (220x136 SVG units) with uniform circular knob geometry, sunlit top-left bevel, recessed shadow groove, and extruded cardboard underside edge on lift
- **Modal Sheets & Index:** Native `<dialog>` opened with `showModal()` and `closedby="any"` (with pointer-boundary fallback for Safari), centered over a frosted gallery backdrop (`rgba(242, 242, 239, 0.48)` + `blur(8px)`)
- **Buttons:** Flat monochrome pills and rounded rectangles (8px–999px), no outer glow, subtle active push feedback, minimum 34px desktop and 44px coarse-pointer touch targets, explicit 2.5px Charcoal Ink `:focus-visible` rings with 3px offset
- **Copy Highlights:** Minimal inline emphasis using `font-weight: 650` Charcoal Ink with a whisper bottom ink tint (`inset 0 -0.42em 0 rgba(22, 23, 24, 0.085)`) — no boxed metric dashboards

## 5. Layout Principles
- Zero-scroll single-viewport hero locked to `100dvh` (`overflow: hidden` on screen; unlocked to full height in `@media print`)
- Stationary puzzle behind blurred modal focus — opening a sheet or index never shifts or resizes the puzzle board
- Generous negative space on the 5x7 board: 10 titled clickable pieces balanced by 25 illustrated and blank cardboard pieces
- Mobile sheets collapse cleanly to bottom-anchored drawers under 720px with zero horizontal overflow

## 6. Motion & Interaction
- **Decoupled Hit-Testing:** Stationary top-level SVG hit layer prevents edge hover oscillation when visual pieces lift and rotate
- **Lift Physics:** Slow, deliberate `950ms cubic-bezier(0.37, 0.06, 0.2, 1)` ascent to `-18px`, `scale(1.18)`, and subtle alternating angle (`±1.6°` to `±2.3°`)
- **GPU Budget:** Animate strictly `transform` and `opacity` using pre-rendered SVG shadow layers; never leave permanent `will-change` on idle pieces
- **Reduced Motion:** Under `prefers-reduced-motion: reduce`, disable scale/tilt jumps and use a calm high-contrast outline highlight

## 7. Anti-Patterns (Banned)
- No pure black (`#000000`), no `Inter`, no generic serif fonts (`Georgia`, `Times New Roman`)
- No purple/blue AI neon gradients or glowing drop shadows
- No emojis, no stat/metric dashboard boxes on Experience or Project sheets, no invented numbers
- No custom focus traps or `div role="dialog"` modals where native `<dialog>` applies
- No filler prompts ("Scroll to explore", bouncing arrows)

# Original fish restoration verification

Verified locally on September 4, 2026. Swim-as-recorded playback and the
calculated 92→278 loop verified with Node placement checks on September 5,
2026 (browser suite not re-run; no Playwright in this environment).

## Original appearance

The active packed video, metadata, source recording, and preparation files are
unchanged. The generated 3D mesh and synthetic fin animation have been removed.

The browser parity test decodes source frames 0, 60, 140, 210, 298, and 334.
For each, it compares every sampled glyph with the frozen original sampler,
then compares the rendered canvas with the original painter at the same
translation, scale, character-clock time, and inherited text styling, with
the particle effect null.
All six comparisons have identical glyph data and zero differing pixel bytes.
The reference code is retained in `tests/fixtures/original-glyph-reference.js`
from the original renderer at commit `6718f96`, updated once for the two-tone
marking render (cells brighter than `stripeLuma` sample as stripe glyphs and
paint in `stripeColor`).

An initial parity-test mismatch came from comparing a detached reference
canvas with the page canvas. Giving both the same inherited font-synthesis
and smoothing styles resolved the mismatch without changing the renderer.

## Calculated loop and lifecycle

`node tests/placement.cjs` checks recorded-pose placements across six
viewport sizes. It verifies:

- Uniform scaling and translation preserve source displacements, and each
  recorded center maps exactly onto the fixed stage.
- The 92→278 joint holds place (centers ~9.5 source px apart), shares
  silhouette width, and triggers exactly at the end bound; the fish stays on
  stage through the whole loop including across the joint.
- The loop seek only fires while swimming.
- Stripe options honor defaults (155), custom values, and clamping.
- The original poster stays visible and disposal is safe to repeat.

## Loop-joint method

Candidate joints were scored by silhouette-center distance plus half the
width/height distance over all frame pairs. Full-clip ends (0→334) score
~125 and can never match (frontal-narrow-right vs broadside-wide-center).
The best long pair is 92→278 at cost 9.5 with identical 185×143 boxes.
Centroid-aligned matte IoU over the 91/92 × 277/278 neighborhood:

- 92→278: 0.8491 (locked in; acceptance gate ≥ 0.8)
- 92→277: 0.8485, 91→278: 0.8301, 91→277: 0.8282

Travel direction agrees (velocity cosine +0.61), so the hard cut preserves
heading. Known residual: the ~9.5 source px center gap steps ~24 page px at
desktop scale for one frame, covered by the matching silhouette.

## Local preview requirement: range-less servers

`python3 -m http.server` ignores Range requests, which leaves Chrome with a
zero-length seekable range on this clip: every seek snaps back to zero and
the opening decode stalls forever on a frozen poster (no errors logged).
Diagnosed September 5, 2026 in headless Chrome: `seekable.end(0) === 0`,
manual seeks firing `seeked` yet `currentTime` stuck at 0. The renderer now
fetches the ~1MB clip once and plays it from a blob URL, which needs no
ranges, so local preview and range-capable hosting behave identically (blob
playback verified end-to-end in headless Chrome: full seekable range, three
counted loops, zero page errors). Direct `src` remains as the fallback if
fetch fails or is unavailable.

The browser suite observes three calculated loops at the original 1.15×
speed. Each loop seek is checked with the joint pose fully on stage: no
blank frame, no positional pop.

The suite covers pause/resume without a changed pose or position, reduced
motion, simulated visibility and BFCache events, disposal, direct-file poster
preview, blocked-video poster fallback, JavaScript-disabled content, and
Canvas failure. It also checks playback without requestVideoFrameCallback.
That fallback test exposed duplicate seek-completion callbacks pausing an
already-started video. Completion now ignores stale callbacks and queues
only one fallback paint at a time.

## Website preservation

Compared with the accepted redesign at the start of this correction:

- Portfolio copy, layout, project illustrations, links, and navigation remain.
- The hero backing fade is removed and the hero is ~20% more compact.
- Six browser viewport sizes have no horizontal overflow; skip navigation and
  section anchors work, and scrolling does not drive fish travel.

JavaScript syntax checks and `git diff --check` passed. Screenshots and the
machine-readable report are written to `/tmp/original-fish-check` by
`tests/browser.cjs`.

## Local performance

100 animation-frame intervals per viewport at device pixel ratio 2.
Rendering time is the moving average of the JavaScript drawing work, excluding
video decoding and browser compositing. The browser reported zero page errors.

| Viewport | Average fps | Rendering time |
| --- | ---: | ---: |
| 1440 × 900 | 60 | 2.23 ms |
| 2560 × 1440 | 60 | 1.47 ms |
| 768 × 1024 | 60 | 0.42 ms |
| 390 × 844 | 60 | 0.52 ms |
| 320 × 568 | 60 | 0.85 ms |
| 844 × 390 | 60 | 0.63 ms |

## Limits

These are local headless Chromium checks on this Mac, including phone-sized
viewports at device pixel ratio 2. Physical phones, Safari, and Firefox have
not been tested. Visibility and BFCache events are simulated rather than
actual OS backgrounding and browser history restoration. Source-edge fin
cropping remains exactly as recorded. No deployment or domain changes were
made. The September 5 updates (direct recorded mapping, calculated 92→278
loop, two-tone stripe markings, hero without backing fade, dark theme
with fish recolor) passed the Node placement suite, a headless theme-wiring
suite (OS init, toggle, persistence, OS follow, fish-failure and
storage-denied paths), a headless loop-driver suite (seek counting, repeat
loops, pause/resume), and syntax/`git diff --check` gates here; the
Playwright browser suite, including the two-tone parity comparison and the
three-loop observation, still needs a re-run where Playwright is installed.

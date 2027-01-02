# Changelog

What changed in each version of `@sharadox/animation-web-library`, newest first.

## 0.5.2

Documentation from its JSDoc: documentation.json, llms.txt and a short README, written by documentation-generate; a shorter agent guide.

## 0.5.1

ScrollWords takes variable: a CSS custom property that receives each word's progress (0 to 1) instead of its opacity, so a page can light the words with its own colors and keep their contrast.

## 0.5.0

A logo floating in 3D: FloatingMarkScene (fitted to its box, rise or fade entrance, pointer facing, grab and spin, paused off screen, still with reduced motion), and its parts FloatingMark, useMarkControl, markGeometry and drawingSize, extracted from Luis Pires Decor's hero; three and @react-three/fiber are optional peers.

## 0.4.4

Uses web-library 0.12.1-development.75, so the Luis Pires Decor sites install one copy of it.

## 0.4.3

License hub layout (LICENSE.md, texts in source/license), AGENTS.md, flat workspace paths, verb-named scripts and changelog entries for every version; no change to the code.

## 0.4.2

Workflows from git-hub-action-library v0.2.2: npm Trusted Publishing only

## 0.4.1

Uses motion 14 (no change to the animations).

## 0.4.0

- `offscreen-loops`: `OffscreenLoops`, which lets a page's endless CSS animations rest while what they move is off screen (each element on its own, SVG drawings animated with SMIL included; it only resumes what it paused itself) (on sharadox.com, the main thread went from about 95% busy to under 40% while reading the lower sections). Entrances and scroll-driven animations are left alone; nothing looks different.
- The marquee only works while it is on screen (it rests off screen and carries on from where it was), and measures its track when its size changes instead of every frame.

## 0.3.1

- Every export documented in README and llms.txt (#25)
- No side effects declared (#26)

## 0.3.0

- EASE: the one easing every animation uses (0.3.0) (#23)

## 0.2.5

- Workflows from the shared source (#18)
- Workflows from the shared source (#19)
- Latest Sharadox libraries: web-library ^0.8.0 (#22)

## 0.2.4

- Scroll words: light the last word fully (0.2.4) (#16)

## 0.2.3

- Sideways scrolling of the marquee glides (0.2.3) (#11)

## 0.2.2

- Scroll the marquee sideways with a trackpad or Shift and the wheel (0.2.2) (#9)

## 0.2.1

- Only what's on screen settles on a soft navigation (0.2.1) (#7)

## 0.2.0

- Security policy; shared actions 0.1.6 (third-party actions pinned) (#3)
- Entrance effects skip a soft navigation (0.2.0) (#5)

## 0.1.1

- American English; engines follows the Node.js LTS (#1)

## 0.1.0

- Start animation-web-library (0.1.0)

# @sharadox/animation-web-library

Animations for React websites: content that reveals as it scrolls into view, sentences that light up word by word, counters that count up, an endless strip you can grab and fling, and a logo floating in 3D. Each one respects reduced-motion settings.

## Install

```sh
pnpm add @sharadox/animation-web-library
```

## API

| Import                                   | Export                                                                                                         | What it does                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `…/ease`                                 | `EASE`: the easing every animation uses, cubic-bezier(0.22, 1, 0.36, 1)                                        |
| `…/reveal`                               | `<Reveal delay? y? blur? margin? className?>`                                                                  | Fades, lifts and unblurs its children the first time they scroll into view (Motion)                                                                                                                                                                                                                                                                                 |
| `…/scroll-word`                          | `<ScrollWords text className? offset? opacity? span?>`                                                         | A paragraph whose words brighten as it scrolls through the viewport                                                                                                                                                                                                                                                                                                 |
| `…/in-view`                              | `useInView(threshold = 0.35)` → `[reference, inView]`                                                          | True once the element has been visible enough; stays true                                                                                                                                                                                                                                                                                                           |
| `…/count-up`                             | `useCountUp(target, start, durationMilliseconds = 1600)`                                                       | Eases a number from 0 to the target; jumps there with reduced motion                                                                                                                                                                                                                                                                                                |
| `…/marquee`                              | `useMarquee({ speed = 40 })` → reference                                                                       | An endless strip (two identical groups side by side) that slides, can be dragged and flung with inertia, and glides sideways under a trackpad or Shift + wheel                                                                                                                                                                                                      |
| `…/floating-mark-scene` (default export) | `<FloatingMarkScene svg label width? fit? entrance? material? camera? background? lights? fallback? onStart?>` | A flat mark (an SVG) as polished metal floating in 3D, filling its box: it floats, faces the pointer when near, can be grabbed and spun, pauses off screen, and holds still with reduced motion. Fitted to the box (`fit`, half its smaller side by default) or a set `width`. Needs `three` and `@react-three/fiber`; load it with `next/dynamic` and `ssr: false` |

The 3D pieces need the optional peers `three` and `@react-three/fiber` (`pnpm add three @react-three/fiber`); nothing else in the library does.

```tsx
// A static flat mark shows first (no layout shift, no spinner); the 3D one fades in over it.
const FloatingMarkScene = dynamic(() => import("@sharadox/animation-web-library/floating-mark-scene"), { ssr: false });
<FloatingMarkScene svg={markSvg} label="Micael Pires" fit={0.5} entrance="fade" onStart={() => setStarted(true)} />;
```

```tsx
const [card, seen] = useInView<HTMLDivElement>();
const followers = useCountUp(12480, seen);
```

### Also exported

Smaller parts, mostly building blocks of the main exports:

- `…/floating-mark`: `<FloatingMark svg still control onLocate width? position? rest? shape? material? environmentBlur? entrance? onStart?>`, the mark itself inside a `Canvas` of your own (with `useMarkControl`), for scenes with more in them
- `…/mark-control`: `useMarkControl<Box>()` → `{ box, control, locate, grabbable, grabbing, visible }`: the pointer, drags, throws and visibility a floating mark needs
- `…/mark-geometry`: `markGeometry({ svg, width = 1, depth?, bevelThickness?, bevelSize?, bevelSegments = 4, curveSegments = 8 })` → a `three` `ExtrudeGeometry`: the drawing's paths extruded with a soft bevel, centered, the right way up
- `…/drawing-size`: `drawingSize(svg)` → `{ width, height }` from the viewBox (or the width and height attributes)
- `…/scroll-word/word`: ScrollWord: one word of a ScrollWords sentence, brightening as scroll progress reaches its place (used by ScrollWords)

## Develop

`pnpm verify` runs formatting, lint, type-check, tests with 100% coverage and the build. Branches follow `<feature>.development` → `development` → `index`, and releases are `v<version>` tags on `index`.

## License

Licença de Código Aberto Sharadox (Sharadox Open Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience.

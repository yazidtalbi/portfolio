# Renaissance scroll animation — Astro + React + GSAP

A drop-in scroll scene built from the supplied painting. The artwork has been split into a cleaned background, movable head, movable hand/pencil, and closed-eyelid overlay. The React island uses GSAP ScrollTrigger to scrub the motion with the page scroll.

## Included

- `src/components/RenaissanceScroll.tsx` — React animation component
- `src/components/renaissance-scroll.css` — layout, responsive scene, compositing
- `src/pages/renaissance-demo.astro` — working Astro page example
- `public/renaissance/background.webp` — subtly cleaned base image
- `public/renaissance/head.png` — transparent movable head layer
- `public/renaissance/hand.png` — transparent movable wrist, hand and pencil layer
- `public/renaissance/eye-closed.png` — blink overlay
- `public/renaissance/scene-original.webp` — ambient blurred backdrop
- `scripts/generate_layers.py` — repeatable asset-generation script
- `scripts/render_preview.py` — renders the supplied `preview.mp4`

## Install in your Astro project

```bash
npx astro add react
npm install gsap @gsap/react
```

Copy these folders into the equivalent locations in your project:

```text
public/renaissance/
src/components/RenaissanceScroll.tsx
src/components/renaissance-scroll.css
```

Then use the island inside a `.astro` page:

```astro
---
import RenaissanceScroll from '../components/RenaissanceScroll';
---

<RenaissanceScroll client:load fit="cover" scrollVh={320} />
```

Use `client:load` when the animation is the first hero on the page. For a scene farther down the page, `client:visible` can delay hydration until it approaches the viewport.

## Props

```ts
assetBase?: string;       // default: '/renaissance'
scrollVh?: number;        // default: 320
fit?: 'cover' | 'contain';// default: 'cover'
className?: string;
ariaLabel?: string;
```

### Recommended settings

- Desktop immersive hero: `fit="cover" scrollVh={320}`
- Preserve the entire 4:3 painting: `fit="contain"`
- Faster mobile section: the CSS automatically reduces the distance to `240svh`

## Motion structure

- 0–18%: static establishing frame
- 18–50%: first hand/pencil stroke and drawn line reveal
- 36–82%: subtle head turn / thinking gesture
- around 50%: side-profile blink
- 58–100%: second hand gesture, return to rest, camera push completes

All movement is intentionally small. Increasing the head or hand rotation too far exposes the source-image cleanup strip and makes the oil-painting cutout feel artificial.

## Tuning

Edit these blocks in `RenaissanceScroll.tsx`:

```ts
// Head range
rotation: 1.15

// Hand range
rotation: -1.25
x: -5
y: 3

// Camera push
scale: 1.055
```

The transform pivots are calibrated for this exact image:

```ts
head: transformOrigin: '50% 50%'
hand: transformOrigin: '87% 66%'
```

## Accessibility and performance

- The full scene has one descriptive alt text; duplicated animation layers are hidden from assistive technology.
- `prefers-reduced-motion: reduce` disables the scroll animation and turns the section into a static viewport.
- The background image is preloaded in the demo page.
- The isolated moving layers are GPU-promoted with `will-change` and `translateZ(0)`.
- Keep the component as one Astro React island rather than hydrating the whole page.

## Asset regeneration

The generation script expects the original source at:

```text
/mnt/data/image(92).png
```

Change the `SOURCE` constant in `scripts/generate_layers.py` when running it elsewhere, then run:

```bash
python scripts/generate_layers.py
python scripts/render_preview.py
```

The masks are exported too (`head-mask.png` and `hand-mask.png`) so they can be refined manually in Photoshop if you later want larger movement ranges.

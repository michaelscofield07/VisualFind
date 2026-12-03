# VisualFind — Find Anything. Across Every Image.

A premium, light-themed landing page and interactive concept demo for **VisualFind**, a multi-object visual search engine for image collections.

Search thousands of images using natural language, multiple objects, visual references and intelligent search conditions. VisualFind identifies objects and attributes, retrieves matching images and highlights the visual evidence behind each result.

## Status

VisualFind is an early-stage concept. The interactive demo is a **simulated, local front-end demonstration** using a fixed sample image collection and keyword-based condition matching. No model, object detector or backend API is connected. The developer API shown on the site is illustrative.

## Tech Stack

- **Next.js 14** (App Router)
- **React 18 + TypeScript**
- **Tailwind CSS**
- **Framer Motion** — entrance choreography, scroll parallax, shared-layout navigation
- **Lucide React** — icons
- **next/image** — responsive image loading from Unsplash

## Design System

Inspired by the supplied Pika-style reference and built around the provided token set:

- **Palette:** eggshell `#fcfaf7`, ink `#111111`, banana `#fff785`, butter `#fefbcf`, lilac `#cfc3ff`, mint `#b7f699`, sakura `#ffd2fd`
- **Typography:** Archivo (display, uppercase) + Inter (body), responsive clamp sizes
- **Shape:** pill badges, 8px small buttons, 12px primary buttons, 16px cards, 24px feature panels
- **Motion:** `cubic-bezier(0.23, 1, 0.32, 1)` with scroll reveals, 3D tilt on cards, parallax glows, infinite marquees and reduced-motion support
- **Texture:** subtle grain, hairline borders, layered glass only where it adds depth

## Sections

1. Hero with the generated VisualFind product video
2. Capabilities — six discovery modes in an asymmetric bento grid
3. Interactive demo — query parsing, condition chips, filters, ranked results, bounding boxes and condition reports
4. How it works — three-step path from sentence to evidence
5. Applications — four use cases plus two infinite image marquees
6. Made with VisualFind — filterable gallery with hover bounding boxes and a preview lightbox
7. For developers — capability grid and copyable illustrative API snippets
8. Research — dark architecture section covering YOLO, CLIP/SigLIP, FAISS/Qdrant and OpenCV
9. Roadmap — current image-search scope vs. planned capabilities
10. CTA and dark footer

## Hero video

The hero video lives at:

```
public/videos/visualfind-hero.mp4
```

It is a muted, looping, controls-free HTML video with a poster frame at `public/videos/visualfind-hero-poster.jpg`. The audio track was removed with:

```bash
ffmpeg -i source.mp4 -c copy -an public/videos/visualfind-hero.mp4
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

## Project structure

```
app/
  globals.css          design tokens, component classes, motion utilities
  layout.tsx           fonts, metadata, viewport
  page.tsx             section composition
components/
  sections/            Navbar, Hero, Capabilities, Demo, HowItWorks,
                       UseCases, Gallery, Developers, Research, Roadmap,
                       CTA, Footer
  ui/                  Button, Card, Input, Reveal, TiltCard, SectionHeading,
                       BoundingBox, Lightbox, Marquee, Logo
lib/
  images.ts            sample image collection, search parser, ranking helpers
public/
  videos/              hero video + poster
```

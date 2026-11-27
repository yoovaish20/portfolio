# Vaishnavi Pal — portfolio

Personal site of **Vaishnavi Pal**, a first-year Computer Science student at
Newton School of Technology. It shows my projects, what I'm learning, and where
to find me on GitHub.

The look is an ink-wash painting: a misty mountain landscape, cherry branches
and a moonlit lake. Every picture on the page is drawn in the browser with code
(SVG, canvas and WebGL shaders), so the site ships no image files.

## Built with

- [Next.js](https://nextjs.org) (App Router, static export)
- [GSAP](https://gsap.com) with ScrollTrigger and SplitText for animation
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- Hand-written WebGL shaders for the ink reveals, the menu and the lake

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Build

```bash
npm run build
```

This writes a static site to `out/`, which can be hosted on Vercel, Netlify or
GitHub Pages.

## Where things live

| Path | What it is |
|---|---|
| `app/` | Layout, page and global styles |
| `components/` | Page sections (hero, projects, skills, about, contact) |
| `lib/motion/projects.js` | The project list shown on the page |
| `lib/motion/art.js` | Procedural ink-wash artwork |
| `lib/motion/gl.js` | WebGL shaders |
| `lib/motion/index.js` | All page animation |

To add a project, add an entry to `lib/motion/projects.js`.

Visitors who prefer reduced motion get a still version of the page, and slower
devices get a lighter version without WebGL (add `?lite=1` to the URL to try it).

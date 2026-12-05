# Fayakun · Portofolio

A premium interactive portfolio — built with Astro 7 as a static site with zero framework runtime, hand-written WebGL-free visuals, and CSS-driven motion.

**Live → [letsfaywme.my.id](https://letsfaywme.my.id)**

---

## Stack

| Area | |
|------|---|
| Framework | Astro 7 (static + ClientRouter) |
| Language | TypeScript |
| Styling | CSS custom properties (no Tailwind) |
| Animation | CSS transitions + vanilla TS islands |
| Fonts | Instrument Sans, JetBrains Mono (Astro Fonts API) |
| Icons | Inline SVG sprite (26 symbols) |
| Email | Resend |

---

## Running Locally

```bash
npm install
npm run dev       # dev server (localhost:4321)
npm run build     # production build
npm run preview   # serve the build
npm run check     # astro check (types)
npm run test:run  # vitest, single pass
```

---

## Env

```env
RESEND_API_KEY=re_xxx
```

---

## Structure

```
src/
  pages/              Routes: index, 404, robots.txt, work/[slug], api/contact
  layouts/            Layout.astro (head, fonts, ClientRouter)
  components/         Nav, Hero, Doors, Story, Loader, Footer, Icon
    sections/         Skills, Education, Experience, Certificates, etc.
  scripts/            Vanilla TS islands (no framework)
  data/               Content (site.ts) and the icon sprite data
  styles/             global.css — tokens, reset, reveal, marquee
  lib/                slug, math, contact email template
  assets/images/      Optimised by astro:assets
public/               Static assets (certificates, favicon, grain)
```

---

## Credits

Designed & built by [Fayakun](https://github.com/letsfaywme).

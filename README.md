# Linden — cafe website demo

A demo site for a cafe pitch. Next.js 16, GSAP (ScrollTrigger + SplitText), Framer Motion and Lenis smooth scroll.

## Run it

```
npm install
npm run dev        # http://localhost:3100
npm run build && npm start   # production build
```

## Palettes

Three palettes, switchable with the dots in the header (or in the mobile menu), or by link:

- `/?theme=oat`: Espresso & Oat
- `/?theme=forest`: Forest & Cream
- `/?theme=night`: Roastery Night

Colours are CSS variables at the top of `app/globals.css`. The background colours behind each signature dish are `DISH_COLORS` in `app/data.js`.

## What moves

- Preloader (wordmark + counter, then a curtain lift), shown once per visit
- Hero: image settles from a zoom, headline lines rise out of masks, rotating badge, parallax on scroll
- Intro paragraph lights up word by word as you scroll, with small photos inline
- House favourites: pinned horizontal scroll, the background shifts colour per dish, plates rotate (a swipe carousel on phones)
- Menu: animated tab underline, staggered list, a photo that follows the cursor over each item
- Story image opens up and parallaxes; a marquee speeds up with scroll velocity; the gallery drifts sideways
- Booking form with inline validation and an animated confirmation; magnetic buttons; giant footer wordmark
- Everything respects `prefers-reduced-motion`

## Rebranding for a client

- **Content:** menu, hours, signatures and gallery live in `app/data.js`; the rest of the copy is in `app/Site.jsx`.
- **Invented details to replace:** the address, phone, email, founders (Mira & Tom Halden), menu items and prices.
- **Photos:** stand-ins from Unsplash (free to use, no credit required), all colour-graded to one warm look. Swap in the client's own photos in `public/img`.
- **Booking:** there is no backend. The form validates, then opens a prefilled email to the cafe. For real bookings, connect Formspree, Resend or OpenTable.

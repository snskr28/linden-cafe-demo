"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { THEMES, DISH_COLORS, SIGNATURES, MENU, HOURS, GALLERY, EMAIL } from "./data";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const EASE = [0.16, 1, 0.3, 1];
const BAR = { oat: "#F1E9DC", forest: "#EEEADF", night: "#15100D" };
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/* ---------- helpers ---------- */
const fmt = (m) => {
  const h = Math.floor(m / 60), mm = m % 60, hh = ((h + 11) % 12) + 1;
  return `${hh}${mm ? ":" + String(mm).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`;
};
function statusFor(now) {
  const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
  const [o, c] = HOURS[d];
  if (m < o) return { open: false, text: `Opens today at ${fmt(o)}` };
  if (m < c) return { open: true, text: `Open now · until ${fmt(c)}` };
  return { open: false, text: `Closed · opens ${fmt(HOURS[(d + 1) % 7][0])} tomorrow` };
}
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
function slotsFor(s) {
  if (!s) return [];
  const [o, , k] = HOURS[parse(s).getDay()];
  const now = new Date(), today = iso(now) === s, nm = now.getHours() * 60 + now.getMinutes();
  const out = [];
  for (let t = o + 30; t <= k - 30; t += 30) if (!today || t > nm + 45) out.push(t);
  return out;
}
const pretty = (s) => parse(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);
function Btn({ href, children, className = "", onClick, type, disabled }) {
  const inner = (
    <>
      <span className="btn-label">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
      <Arrow />
    </>
  );
  if (href)
    return (
      <a href={href} className={`btn magnetic ${className}`} onClick={onClick}>
        {inner}
      </a>
    );
  return (
    <button type={type || "button"} className={`btn ${className}`} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}

/* ---------- theme dots ---------- */
function Themes({ theme, onPick, label }) {
  const refs = useRef([]);
  return (
    <div className="themes" role="radiogroup" aria-label={label}>
      {THEMES.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => (refs.current[i] = el)}
          role="radio"
          aria-checked={theme === t.id}
          aria-label={t.name}
          title={t.name}
          tabIndex={theme === t.id ? 0 : -1}
          className="dot"
          style={{ "--a": t.dots[0], "--b": t.dots[1] }}
          onClick={(e) => onPick(t.id, e)}
          onKeyDown={(e) => {
            const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!d) return;
            e.preventDefault();
            const n = (i + d + THEMES.length) % THEMES.length;
            refs.current[n]?.focus();
            onPick(THEMES[n].id, null);
          }}
        />
      ))}
    </div>
  );
}

/* ---------- header + sheet ---------- */
function Header({ theme, onPick, openSheet }) {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY, h = innerHeight - 90;
      setSolid(y > h);
      if (y < h || y < last - 4) setHidden(false);
      else if (y > h + 200 && y > last + 4) setHidden(true);
      last = y;
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className="header" data-solid={solid} data-hidden={hidden}>
      <nav className="header-left caps" aria-label="Main">
        <a className="ulink" href="#menu">Menu</a>
        <a className="ulink" href="#story">Story</a>
        <a className="ulink" href="#gallery">Gallery</a>
        <a className="ulink" href="#visit">Visit</a>
        <button className="burger caps" onClick={openSheet} aria-haspopup="dialog">
          <i aria-hidden="true" /> Menu
        </button>
      </nav>
      <a href="#top" className="logo" aria-label="Linden, back to top">
        <span className="logo-word">Linden</span>
        <span className="logo-sub">Coffee · Bakery · Est. 2019</span>
      </a>
      <div className="header-right">
        <Themes theme={theme} onPick={onPick} label="Colour palette" />
        <Btn href="#reserve">Reserve</Btn>
        <button className="burger caps" onClick={openSheet} aria-haspopup="dialog">
          <i aria-hidden="true" /> Menu
        </button>
      </div>
    </header>
  );
}

function Sheet({ open, close, theme, onPick }) {
  const first = useRef(null);
  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const k = (e) => e.key === "Escape" && close();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open, close]);
  const links = [["#menu", "Menu"], ["#story", "Our story"], ["#gallery", "Gallery"], ["#reserve", "Reserve"], ["#visit", "Visit"]];
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.5, ease: [0.77, 0, 0.175, 1] } }}
          transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1] }}
        >
          <div className="sheet-top">
            <span className="logo-word">Linden</span>
            <button className="caps" onClick={close} style={{ padding: "12px 0" }}>Close</button>
          </div>
          <nav aria-label="Mobile">
            {links.map(([h, l], i) => (
              <div key={h} style={{ overflow: "hidden" }}>
                <motion.a
                  href={h}
                  ref={i === 0 ? first : undefined}
                  onClick={close}
                  style={{ display: "block" }}
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.06 }}
                >
                  {l}
                </motion.a>
              </div>
            ))}
          </nav>
          <div className="sheet-foot">
            <span className="caps">7 Linden Row</span>
            <Themes theme={theme} onPick={onPick} label="Colour palette" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- preloader ---------- */
function Loader({ onDone }) {
  const ref = useRef(null);
  useGSAP(
    () => {
      const root = document.documentElement;
      if (root.classList.contains("no-loader")) {
        onDone(false);
        return;
      }
      const count = { v: 0 };
      const el = ref.current;
      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem("linden-seen", "1");
          root.classList.add("no-loader");
        },
      });
      tl.to(el.querySelectorAll(".loader-word span"), { yPercent: -105, y: 0, duration: 0.01 }, 0)
        .fromTo(el.querySelectorAll(".loader-word span"), { yPercent: 105 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06 }, 0.1)
        .to(count, { v: 100, duration: 1.5, ease: "power2.inOut", onUpdate: () => (el.querySelector(".loader-count").textContent = String(Math.round(count.v)).padStart(3, "0")) }, 0)
        .to(el.querySelectorAll(".loader-word span"), { yPercent: -105, duration: 0.6, ease: "power3.in", stagger: 0.03 }, 1.55)
        .add(() => onDone(true), 1.9)
        .to(el, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 1.85);
    },
    { scope: ref }
  );
  return (
    <div className="loader" ref={ref} aria-hidden="true">
      <div className="loader-word display">
        {"Linden".split("").map((c, i) => (
          <span key={i} className={i === 0 ? "" : "it"}>{c}</span>
        ))}
      </div>
      <span className="loader-note caps">Coffee & bakery · Linden Row</span>
      <span className="loader-count">000</span>
    </div>
  );
}

/* ---------- hero ---------- */
function Hero({ status, start }) {
  const ref = useRef(null);
  useGSAP(
    () => {
      if (start === null) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(".hero h1", { type: "lines", mask: "lines", linesClass: "hl" });
        const d = start ? 0.15 : 0.1;
        gsap.set(".hero-inner", { autoAlpha: 1 });
        gsap.fromTo(".hero-media", { scale: 1.28 }, { scale: 1, duration: 2.2, ease: "expo.out", delay: start ? 0 : 0 });
        gsap.from(split.lines, { yPercent: 115, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: d + 0.2 });
        gsap.from(".hero-side > *", { y: 30, autoAlpha: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: d + 0.55 });
        gsap.from(".badge", { scale: 0.4, autoAlpha: 0, rotate: -90, duration: 1.6, ease: "expo.out", delay: d + 0.7 });
        // scroll
        gsap.to(".hero-media", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(".hero h1", { yPercent: -35, autoAlpha: 0.15, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(".badge", { rotate: 200, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } });
        return () => split.revert();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set(".hero-inner", { autoAlpha: 1 }));
    },
    { scope: ref, dependencies: [start] }
  );
  return (
    <section className="hero" id="top" ref={ref} aria-labelledby="hero-h">
      <div className="hero-media">
        <img src="/img/hero.jpg" alt="Sunlight across the tables and plants of a warm wooden cafe" fetchPriority="high" />
      </div>
      <div className="badge" aria-hidden="true">
        <svg viewBox="0 0 200 200">
          <defs>
            <path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          </defs>
          <text fill="currentColor" style={{ font: "500 15px var(--f-text)", letterSpacing: "0.32em", textTransform: "uppercase" }}>
            <textPath href="#circ">Roasted every Thursday · Linden Row ·</textPath>
          </text>
        </svg>
        <span className="badge-core">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
            <ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(30 12 12)" />
            <path d="M8.6 5.2c2.4 2.6 1 5.6 2.2 7.6 1.1 1.9 3.6 3 4.6 6" />
          </svg>
        </span>
      </div>
      <div className="hero-inner" style={{ visibility: "hidden" }}>
        <h1 id="hero-h" className="display">
          Slow coffee,
          <br />
          <em>warm</em> bread.
        </h1>
        <div className="hero-side">
          <p className="status caps" data-open={status?.open ?? true}>
            <i aria-hidden="true" />
            {status ? status.text : "Open daily from 7am"}
          </p>
          <p>A neighbourhood coffee house and bakery on Linden Row. Roasting on Thursdays, baking before sunrise, brunch until three.</p>
          <div className="hero-actions">
            <Btn href="#reserve" className="primary">Book a table</Btn>
            <Btn href="#menu" className="ghost">See the menu</Btn>
          </div>
        </div>
      </div>
      <span className="scroll-cue" aria-hidden="true" />
    </section>
  );
}

/* ---------- intro (scrubbed words) ---------- */
const INTRO = [
  "A", "neighbourhood", "coffee", "house", { img: "/img/latte.jpg" }, "on", "Linden", "Row.", "We", "roast", "on", "Thursdays,", "bake", { img: "/img/croissant.jpg" },
  "before", "sunrise", "and", "keep", "half", "our", "tables", "for", "whoever", "walks", "in.", { img: "/img/window.jpg" },
];
function Intro() {
  const ref = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.fromTo(".intro-text .w", { opacity: 0.14 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".intro-text", start: "top 78%", end: "bottom 45%", scrub: true } });
        gsap.fromTo(".pill-img", { clipPath: "inset(0% 40% round 999px)" }, { clipPath: "inset(0% 0% round 999px)", ease: "power2.out", stagger: 0.25, scrollTrigger: { trigger: ".intro-text", start: "top 75%", end: "bottom 50%", scrub: true } });
        gsap.from(".intro-meta > div", { y: 30, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".intro-meta", start: "top 90%" } });
      });
    },
    { scope: ref }
  );
  return (
    <section className="intro" ref={ref} aria-labelledby="intro-h">
      <h2 id="intro-h" className="caps">Welcome to Linden</h2>
      <p className="intro-text display">
        {INTRO.map((t, i) =>
          typeof t === "string" ? (
            <Fragment key={i}>
              <span className="w">{t}</span>{" "}
            </Fragment>
          ) : (
            <Fragment key={i}>
              <span className="w">
                <span className="pill-img" aria-hidden="true">
                  <img src={t.img} alt="" loading="lazy" />
                </span>
              </span>{" "}
            </Fragment>
          )
        )}
      </p>
      <div className="intro-meta">
        <div>
          <b>Weekdays</b>7am – 5pm
        </div>
        <div>
          <b>Weekends</b>8am – 4pm
        </div>
        <div>
          <b>Find us</b>7 Linden Row, Old Town
        </div>
      </div>
    </section>
  );
}

/* ---------- signatures: pinned horizontal, colour shifting ---------- */
function Signatures({ theme }) {
  const ref = useRef(null);
  const colors = DISH_COLORS[theme];
  const [active, setActive] = useState(0);
  const colorsRef = useRef(colors);
  const stRef = useRef(null);
  colorsRef.current = colors;
  // palette change: recolour in place, never rebuild the pin (that would shift the page)
  useEffect(() => {
    const st = stRef.current;
    if (st && ref.current) ref.current.style.backgroundColor = gsap.utils.interpolate(colors)(st.progress);
  }, [colors]);
  useGSAP(
    () => {
      const section = ref.current;
      const track = section.querySelector(".sig-track");
      const n = SIGNATURES.length;
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 861px) and ${MOTION_OK}`, () => {
        const move = gsap.to(track, {
          x: () => -(n - 1) * innerWidth,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            pin: true,
            start: "top top",
            end: () => "+=" + (n - 1) * innerWidth * 0.9,
            scrub: 0.9,
            snap: { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.8 }, ease: "power2.inOut", delay: 0.05 },
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              section.style.backgroundColor = gsap.utils.interpolate(colorsRef.current)(self.progress);
              section.querySelector(".sig-bar i").style.transform = `scaleX(${self.progress})`;
              setActive(Math.round(self.progress * (n - 1)));
            },
          },
        });
        section.querySelectorAll(".sig-slide").forEach((slide) => {
          gsap.fromTo(slide.querySelector(".plate"), { rotate: -50, scale: 0.78 }, { rotate: 50, scale: 0.78, ease: "none", keyframes: { scale: [0.78, 1, 0.78] }, scrollTrigger: { trigger: slide, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
          gsap.fromTo(slide.querySelector(".sig-text"), { x: 160, autoAlpha: 0 }, { x: -160, autoAlpha: 1, ease: "none", keyframes: { autoAlpha: [0, 1, 1, 0] }, scrollTrigger: { trigger: slide, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
        });
        stRef.current = move.scrollTrigger;
        gsap.from(".sig-head > *", { y: 40, autoAlpha: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: section, start: "top 70%" } });
        return () => {
          section.style.backgroundColor = "";
          stRef.current = null;
        };
      });
      // phones & reduced motion: native swipe, colour follows the visible dish
      mm.add(`(max-width: 860px), (prefers-reduced-motion: reduce)`, () => {
        const io = new IntersectionObserver(
          (es) => es.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.i))),
          { root: track, threshold: 0.6 }
        );
        section.querySelectorAll(".sig-slide").forEach((s) => io.observe(s));
        return () => io.disconnect();
      });
    },
    { scope: ref }
  );
  return (
    <section
      className="sig"
      ref={ref}
      aria-labelledby="sig-h"
      style={{ "--sig-0": colors[0] }}
      data-active={active}
    >
      <style>{`@media (max-width: 860px), (prefers-reduced-motion: reduce){.sig{background-color:${colors[active]} !important;transition:background-color .7s var(--e-out)}}`}</style>
      <div className="sig-pin">
        <div className="sig-head">
          <h2 id="sig-h" className="display">
            House <em>favourites</em>
          </h2>
          <p>Five things our regulars order without looking at the menu.</p>
        </div>
        <ul className="sig-track">
          {SIGNATURES.map((s, i) => (
            <li className="sig-slide" key={s.name} data-i={i}>
              <div className="plate">
                <div className="plate-in">
                  <img src={s.img} alt={s.alt} loading="lazy" />
                </div>
              </div>
              <div className="sig-text">
                <h3 className="display">{s.name}</h3>
                <p>{s.note}</p>
                <span className="price num">{s.price}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="sig-progress caps" aria-hidden="true">
          <span className="num">{String(active + 1).padStart(2, "0")}</span>
          <span className="sig-bar">
            <i />
          </span>
          <span className="num">{String(SIGNATURES.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}

/* ---------- menu with floating image ---------- */
const CATS = Object.keys(MENU);
function Menu() {
  const ref = useRef(null);
  const [cat, setCat] = useState("Coffee");
  const [hover, setHover] = useState(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(matchMedia("(hover: hover) and (pointer: fine)").matches), []);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        SplitText.create(".menu-head h2", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".menu-head", start: "top 80%" } }),
        });
        gsap.from(".menu-head p, .tabs", { y: 30, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".menu-head", start: "top 75%" } });
      });
    },
    { scope: ref }
  );
  const items = MENU[cat];
  const tabRefs = useRef([]);
  return (
    <section className="menu" id="menu" ref={ref} aria-labelledby="menu-h" onMouseMove={(e) => { x.set(e.clientX); y.set(e.clientY); }}>
      <div className="menu-head">
        <h2 id="menu-h" className="display">
          The <em>menu</em>
        </h2>
        <p>Coffee roasted behind the counter, bread from our own oven, and brunch served until three.</p>
      </div>
      <div className="tabs" role="tablist" aria-label="Menu sections">
        {CATS.map((c, i) => (
          <button
            key={c}
            ref={(el) => (tabRefs.current[i] = el)}
            role="tab"
            id={`t-${c}`}
            aria-selected={cat === c}
            aria-controls="menu-panel"
            tabIndex={cat === c ? 0 : -1}
            className="tab"
            onClick={() => setCat(c)}
            onKeyDown={(e) => {
              const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
              if (!d) return;
              const n = (i + d + CATS.length) % CATS.length;
              tabRefs.current[n]?.focus();
              setCat(CATS[n]);
            }}
          >
            {c}
            {cat === c && <motion.span layoutId="tab-line" className="tab-line" transition={{ type: "spring", bounce: 0.15, duration: 0.6 }} />}
          </button>
        ))}
      </div>
      <div id="menu-panel" role="tabpanel" aria-labelledby={`t-${cat}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={cat}
            className="menu-list"
            initial="h"
            animate="s"
            exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
            variants={{ h: {}, s: { transition: { staggerChildren: 0.05 } } }}
            onMouseLeave={() => setHover(null)}
          >
            {items.map((it) => (
              <motion.li
                key={it.name}
                className="mi"
                variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }}
                onMouseEnter={() => setHover(it.img)}
              >
                <span className="mi-thumb" aria-hidden="true">
                  <img src={it.img} alt="" loading="lazy" />
                </span>
                <span className="mi-name">{it.name}</span>
                <span className="mi-dots" aria-hidden="true" />
                <span className="mi-price num">{it.price}</span>
                <span className="mi-desc">{it.desc}</span>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
      <p className="menu-foot">Oat, whole or skimmed milk at no extra cost · Please ask us about allergens</p>
      {fine && (
        <motion.div
          className="menu-float"
          aria-hidden="true"
          style={{ x: sx, y: sy }}
          initial={false}
          animate={hover ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0.6, opacity: 0, rotate: -6 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <AnimatePresence initial={false}>
            {hover && (
              <motion.img
                key={hover}
                src={hover}
                alt=""
                initial={{ clipPath: "inset(100% 0 0 0)", scale: 1.2 }}
                animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.2 } }}
                transition={{ duration: 0.6, ease: EASE }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

/* ---------- story ---------- */
function Story() {
  const ref = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.fromTo(".story-main", { clipPath: "inset(18% 12% 18% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".story", start: "top 85%", end: "top 15%", scrub: true } });
        gsap.fromTo(".story-main img", { yPercent: -12, scale: 1.25 }, { yPercent: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.utils.toArray(".story-small figure").forEach((f, i) =>
          gsap.fromTo(f.querySelector("img"), { yPercent: -15 }, { yPercent: i ? 2 : -2, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } })
        );
        SplitText.create(".story-body h2", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".story-body h2", start: "top 82%" } }),
        });
        gsap.utils.toArray(".story-body p, .story-body .sign").forEach((p) => gsap.from(p, { y: 30, autoAlpha: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: p, start: "top 88%" } }));
      });
    },
    { scope: ref }
  );
  return (
    <section className="story" id="story" ref={ref} aria-labelledby="story-h">
      <figure className="story-main">
        <img src="/img/pour.jpg" alt="A barista pouring milk into a latte in a glass" loading="lazy" />
      </figure>
      <div className="story-body">
        <h2 id="story-h" className="display">
          Baked before sunrise, <em>roasted</em> on Thursdays.
        </h2>
        <p className="lead">Mira and Tom opened Linden in 2019 under the old lime tree on Linden Row, with one oven, a small drum roaster and a long oak table.</p>
        <p>Everything is still made here. The oven is lit at five, the croissants take three days, and every Thursday the roaster fills the street with the smell of the week's coffee. When it's gone, it's gone.</p>
        <p>We keep half the room unbooked, because the best mornings usually start with someone walking in off the street.</p>
        <p className="sign">
          Mira & Tom Halden
          <small>Founders</small>
        </p>
        <div className="story-small">
          <figure>
            <div style={{ overflow: "hidden", borderRadius: 6, aspectRatio: "4/5" }}>
              <img src="/img/roaster.jpg" alt="Coffee beans tumbling out of a drum roaster" loading="lazy" />
            </div>
            <figcaption>Thursday, 6am</figcaption>
          </figure>
          <figure>
            <div style={{ overflow: "hidden", borderRadius: 6, aspectRatio: "4/5" }}>
              <img src="/img/hands.jpg" alt="Hands lifting a fresh sourdough loaf" loading="lazy" />
            </div>
            <figcaption>The first loaf</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ---------- marquee (velocity-aware) ---------- */
function Marquee() {
  const ref = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const loop = gsap.to(".marquee-track", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
        let dir = 1;
        const st = ScrollTrigger.create({
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            dir = self.direction;
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 5);
            gsap.to(loop, { timeScale: dir * boost, duration: 0.2, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: dir, duration: 1.2, ease: "power2.out" }) });
          },
        });
        return () => st.kill();
      });
    },
    { scope: ref }
  );
  const words = ["Coffee", "Bread", "Brunch", "Thursdays", "Slow mornings"];
  const run = (k) => words.map((w, i) => (
    <span key={k + i} className={`display ${i % 2 ? "it" : ""}`}>
      {w} <i />
    </span>
  ));
  return (
    <div className="marquee" ref={ref} aria-hidden="true">
      <div className="marquee-track">
        {run("a")}
        {run("b")}
      </div>
    </div>
  );
}

/* ---------- gallery (scroll-driven drift) ---------- */
function Gallery() {
  const ref = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const row = ref.current.querySelector(".gallery-row");
        gsap.to(row, { x: () => -(row.scrollWidth - innerWidth), ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true } });
        gsap.utils.toArray(".gallery-row figure").forEach((f, i) => gsap.from(f, { y: 80, autoAlpha: 0, duration: 1.2, ease: "expo.out", delay: (i % 4) * 0.06, scrollTrigger: { trigger: ref.current, start: "top 75%" } }));
        SplitText.create(".gallery-head h2", { type: "lines", mask: "lines", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".gallery-head", start: "top 80%" } }) });
      });
    },
    { scope: ref }
  );
  return (
    <section className="gallery" id="gallery" ref={ref} aria-labelledby="gal-h">
      <div className="gallery-head">
        <h2 id="gal-h" className="display">
          A day at <em>Linden</em>
        </h2>
        <p>From the first espresso at seven to the last cinnamon bun at five.</p>
      </div>
      <div className="gallery-row">
        {GALLERY.map((g) => (
          <figure key={g.src}>
            <div className="g-img">
              <img src={g.src} alt={g.alt} loading="lazy" />
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- reserve ---------- */
function Reserve() {
  const ref = useRef(null);
  const [today, setToday] = useState("");
  const [max, setMax] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState(null);
  const [guests, setGuests] = useState(2);
  const [dir, setDir] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle");
  useEffect(() => {
    const now = new Date();
    const start = slotsFor(iso(now)).length ? now : new Date(now.getTime() + 864e5);
    setToday(iso(now));
    setDate(iso(start));
    setMax(iso(new Date(now.getTime() + 60 * 864e5)));
  }, []);
  const slots = useMemo(() => slotsFor(date), [date]);
  useEffect(() => {
    if (time != null && !slots.includes(time)) setTime(null);
  }, [slots, time]);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        SplitText.create(".reserve h2", { type: "lines", mask: "lines", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".reserve", start: "top 70%" } }) });
        gsap.from(".reserve-intro > :not(h2), .card", { y: 50, autoAlpha: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".reserve", start: "top 65%" } });
      });
    },
    { scope: ref }
  );
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!date || date < today || date > max) er.date = "Choose a day from today up to 60 days ahead.";
    if (time == null) er.time = slots.length ? "Pick a time." : "No tables left that day, try another.";
    if (!name.trim()) er.name = "Who is the table for?";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) er.email = "Enter an email like name@example.com.";
    setErrors(er);
    const f = Object.keys(er)[0];
    if (f) return ref.current.querySelector(`[data-f="${f}"]`)?.focus();
    setState("sending");
    setTimeout(() => setState("done"), 1000);
  };
  const mailto = date && time != null
    ? `mailto:${EMAIL}?subject=${encodeURIComponent(`Table for ${guests}, ${pretty(date)} at ${fmt(time)}`)}&body=${encodeURIComponent(`Hello Linden,\n\nI'd like to book a table.\n\nName: ${name}\nDay: ${pretty(date)}\nTime: ${fmt(time)}\nGuests: ${guests}\nEmail: ${email}\n${notes ? "Notes: " + notes + "\n" : ""}`)}`
    : `mailto:${EMAIL}`;
  const inv = (k) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `e-${k}` } : {});
  return (
    <section className="reserve" id="reserve" ref={ref} aria-labelledby="res-h">
      <div className="reserve-intro">
        <h2 id="res-h" className="display">
          Book a <em>table</em>
        </h2>
        <p>We book half the room and keep the rest for walk-ins. Tables are held for fifteen minutes, and we confirm every request by email within the hour.</p>
        <dl className="hours">
          <dt>Monday – Friday</dt>
          <dd>7am – 5pm · kitchen until 3pm</dd>
          <dt>Saturday – Sunday</dt>
          <dd>8am – 4pm · kitchen until 2:30pm</dd>
          <dt>Groups of 9+</dt>
          <dd>{EMAIL}</dd>
        </dl>
      </div>
      <div className="card">
        <AnimatePresence mode="wait" initial={false}>
          {state !== "done" ? (
            <motion.form key="f" className="form" noValidate onSubmit={submit} exit={{ opacity: 0, y: -16, filter: "blur(6px)", transition: { duration: 0.3 } }}>
              <div className="row">
                <div>
                  <label className="lbl" htmlFor="r-date">Date</label>
                  <input id="r-date" data-f="date" className="input" type="date" min={today} max={max} value={date} onChange={(e) => setDate(e.target.value)} {...inv("date")} />
                  {errors.date && <p className="err" id="e-date">{errors.date}</p>}
                </div>
                <div>
                  <span className="lbl" id="g-l">Guests</span>
                  <div className="stepper" role="group" aria-labelledby="g-l">
                    <button type="button" onClick={() => { setDir(-1); setGuests((g) => Math.max(1, g - 1)); }} disabled={guests <= 1} aria-label="One fewer guest">−</button>
                    <output aria-live="polite">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={guests} initial={{ y: `${dir * 100}%`, opacity: 0 }} animate={{ y: "0%", opacity: 1 }} exit={{ y: `${-dir * 100}%`, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                          {guests} {guests === 1 ? "guest" : "guests"}
                        </motion.span>
                      </AnimatePresence>
                    </output>
                    <button type="button" onClick={() => { setDir(1); setGuests((g) => Math.min(8, g + 1)); }} disabled={guests >= 8} aria-label="One more guest">+</button>
                  </div>
                </div>
              </div>
              <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
                <legend className="lbl">Time</legend>
                <div className="slots" role="radiogroup" aria-label="Time" {...(errors.time ? { "aria-describedby": "e-time" } : {})}>
                  {slots.length === 0 && <p className="err">No tables left that day.</p>}
                  {slots.map((s, i) => (
                    <button key={s} type="button" role="radio" aria-checked={time === s} className="slot" data-f={i === 0 ? "time" : undefined} onClick={() => setTime(s)}>
                      {fmt(s)}
                    </button>
                  ))}
                </div>
                {errors.time && <p className="err" id="e-time">{errors.time}</p>}
              </fieldset>
              <div className="row">
                <div>
                  <label className="lbl" htmlFor="r-name">Name</label>
                  <input id="r-name" data-f="name" className="input" autoComplete="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} {...inv("name")} />
                  {errors.name && <p className="err" id="e-name">{errors.name}</p>}
                </div>
                <div>
                  <label className="lbl" htmlFor="r-email">Email</label>
                  <input id="r-email" data-f="email" className="input" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} {...inv("email")} />
                  {errors.email && <p className="err" id="e-email">{errors.email}</p>}
                </div>
              </div>
              <div>
                <label className="lbl" htmlFor="r-notes">Notes (optional)</label>
                <textarea id="r-notes" className="input" placeholder="A highchair, an allergy, a birthday…" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="form-foot">
                <button type="submit" className="btn" disabled={state === "sending"}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {state === "sending" ? (
                      <motion.span key="s" style={{ display: "inline-flex", gap: 10, alignItems: "center" }} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }}>
                        <span className="spinner" /> Checking the room
                      </motion.span>
                    ) : (
                      <motion.span key="i" style={{ display: "inline-flex", gap: 10, alignItems: "center" }} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }}>
                        Request table <Arrow />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
                {time != null && date && <small>{guests} · {pretty(date)} · {fmt(time)}</small>}
              </div>
            </motion.form>
          ) : (
            <motion.div key="d" className="done" role="status" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
              <svg className="check" viewBox="0 0 64 64" aria-hidden="true">
                <motion.circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE }} />
                <motion.path d="M20 33l8 8 17-18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.5 }} />
              </svg>
              <h3 className="display">Thank you, {name.trim().split(" ")[0]}.</h3>
              <p>Your request is ready. Send it to us and we'll confirm your table within the hour.</p>
              <dl>
                <dt>Date</dt><dd>{pretty(date)}</dd>
                <dt>Time</dt><dd>{fmt(time)}</dd>
                <dt>Guests</dt><dd>{guests}</dd>
              </dl>
              <div className="actions">
                <Btn href={mailto}>Send by email</Btn>
                <button className="ulink on" onClick={() => setState("idle")}>Change details</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ---------- visit ---------- */
function Visit() {
  const ref = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        SplitText.create(".visit h2", { type: "lines", mask: "lines", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".visit", start: "top 75%" } }) });
        gsap.fromTo(".visit-img", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: ".visit-img", start: "top 80%" } });
        gsap.fromTo(".visit-img img", { yPercent: -16 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".visit-img", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(".visit-info > div", { y: 40, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".visit-info", start: "top 85%" } });
      });
    },
    { scope: ref }
  );
  return (
    <section className="visit" id="visit" ref={ref} aria-labelledby="visit-h">
      <h2 id="visit-h" className="display">
        Come and <em>visit</em>
      </h2>
      <div className="visit-img">
        <img src="/img/window.jpg" alt="Window tables in warm lamplight" loading="lazy" />
      </div>
      <div className="visit-info">
        <div>
          <h3>Address</h3>
          <p>7 Linden Row<br />Old Town</p>
        </div>
        <div>
          <h3>Getting here</h3>
          <p>Two minutes from the Market Square tram stop</p>
        </div>
        <div>
          <h3>Hours</h3>
          <p>Mon–Fri 7am–5pm<br />Sat–Sun 8am–4pm</p>
        </div>
        <div>
          <h3>Contact</h3>
          <p>
            <a className="ulink" href="tel:+15550142271">+1 555 014 2271</a>
            <br />
            <a className="ulink" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- footer ---------- */
function Footer() {
  const ref = useRef(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from(".footer-mark span", { yPercent: 100, ease: "expo.out", duration: 1.6, stagger: 0.06, scrollTrigger: { trigger: ".footer-mark", start: "top 95%" } });
        gsap.fromTo(".footer-bg img", { scale: 1.2, yPercent: -10 }, { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom bottom", scrub: true } });
        gsap.from(".footer-top > *", { y: 40, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ref.current, start: "top 60%" } });
      });
    },
    { scope: ref }
  );
  return (
    <footer className="footer" ref={ref}>
      <div className="footer-bg" aria-hidden="true">
        <img src="/img/bar.jpg" alt="" loading="lazy" />
      </div>
      <div className="footer-top">
        <h2 className="display">
          See you for <em>coffee.</em>
        </h2>
        <div>
          <h3 className="caps">Explore</h3>
          <ul>
            <li><a className="ulink" href="#menu">Menu</a></li>
            <li><a className="ulink" href="#story">Our story</a></li>
            <li><a className="ulink" href="#reserve">Book a table</a></li>
            <li><a className="ulink" href="#visit">Visit</a></li>
          </ul>
        </div>
        <div>
          <h3 className="caps">Say hello</h3>
          <ul>
            <li>7 Linden Row, Old Town</li>
            <li><a className="ulink" href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li><a className="ulink" href="https://instagram.com" rel="noopener">Instagram</a></li>
          </ul>
        </div>
      </div>
      <p className="footer-mark display" aria-hidden="true">
        {"Linden".split("").map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </p>
      <div className="legal">
        <span>© 2026 Linden Coffee House</span>
        <span>Photography: Unsplash · Sample site</span>
      </div>
    </footer>
  );
}

/* ---------- page ---------- */
export default function Site() {
  const [theme, setTheme] = useState("oat");
  const [sheet, setSheet] = useState(false);
  const [status, setStatus] = useState(null);
  const [start, setStart] = useState(null); // null = waiting for loader, true/false once hero may play
  const lenis = useRef(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "oat");
    const t = () => setStatus(statusFor(new Date()));
    t();
    const id = setInterval(t, 60000);
    return () => clearInterval(id);
  }, []);

  // Lenis + ScrollTrigger on one clock
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (t) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
    };
  }, []);
  useEffect(() => {
    const l = lenis.current;
    if (!l) return;
    if (sheet || start === null) l.stop();
    else l.start();
  }, [sheet, start]);

  // anchors through Lenis, focus follows
  useEffect(() => {
    const on = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      const el = id === "#top" ? document.getElementById("top") : document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      if (lenis.current) {
        lenis.current.start();
        lenis.current.scrollTo(el, { duration: 1.6, force: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
      } else el.scrollIntoView();
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);

  // magnetic buttons
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll(".magnetic")];
    const offs = els.map((el) => {
      const xt = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.45)" });
      const yt = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.45)" });
      const mv = (e) => {
        const r = el.getBoundingClientRect();
        xt((e.clientX - r.left - r.width / 2) * 0.28);
        yt((e.clientY - r.top - r.height / 2) * 0.35);
      };
      const lv = () => {
        xt(0);
        yt(0);
      };
      el.addEventListener("pointermove", mv);
      el.addEventListener("pointerleave", lv);
      return () => {
        el.removeEventListener("pointermove", mv);
        el.removeEventListener("pointerleave", lv);
      };
    });
    return () => offs.forEach((f) => f());
  }, []);

  // refresh triggers after fonts/images settle
  useEffect(() => {
    const r = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(r);
    addEventListener("load", r);
    return () => removeEventListener("load", r);
  }, []);

  const pick = useCallback(
    (id, ev) => {
      if (id === theme) return;
      const root = document.documentElement;
      const apply = () => {
        root.dataset.theme = id;
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[id]);
        try {
          localStorage.setItem("linden-theme", id);
        } catch {}
        const u = new URL(location.href);
        u.searchParams.set("theme", id);
        history.replaceState(null, "", u);
      };
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduce || !ev || ev.detail === 0) {
        setTheme(id);
        apply();
        return;
      }
      const x = ev.clientX, y = ev.clientY;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const t = document.startViewTransition(() => {
        flushSync(() => setTheme(id));
        apply();
      });
      t.ready.then(() =>
        root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 900, easing: "cubic-bezier(0.77, 0, 0.175, 1)", pseudoElement: "::view-transition-new(root)" })
      );
    },
    [theme]
  );

  return (
    <>
      <Loader onDone={(played) => setStart(played)} />
      <Header theme={theme} onPick={pick} openSheet={() => setSheet(true)} />
      <Sheet open={sheet} close={() => setSheet(false)} theme={theme} onPick={pick} />
      <main>
        <Hero status={status} start={start} />
        <Intro />
        <Signatures theme={theme} />
        <Menu />
        <Story />
        <Marquee />
        <Gallery />
        <Reserve />
        <Visit />
      </main>
      <Footer />
    </>
  );
}

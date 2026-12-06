import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { LESSONS } from "./lessons.js";

const ease = [0.22, 1, 0.36, 1];
const SITE = "https://maven.com/lightning-lessons";
const REPO = "https://github.com/dhruvpaleja/maven-by-dhruv";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const HERO_WORDS = ["found.", "indexed.", "all 5,466.", "on Google."];
const TOTAL = 5466, CAP = 5000;
const MISSING = LESSONS.filter((l) => !l.inSitemap);
const MISSING_SIGNUPS = MISSING.reduce((s, l) => s + l.signups, 0);
const fmt = (n) => n.toLocaleString("en-US");
const day = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    let lenis, id = 0, alive = true;
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#" || !lenis) return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -90 }); }
    };
    import("lenis").then(({ default: Lenis }) => {
      if (!alive) return;
      lenis = new Lenis({ lerp: 0.1 });
      const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
      id = requestAnimationFrame(raf);
    });
    document.addEventListener("click", onClick);
    return () => { alive = false; cancelAnimationFrame(id); lenis?.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function Reveal({ children, delay = 0, className = "", y = 20, as = "div", ...rest }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, delay, ease }} {...rest}>
      {children}
    </M>
  );
}

function RotatingWord({ word }) {
  return (
    <span className="relative inline-block h-[1.12em] overflow-hidden align-top text-lime">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-flex" initial="hidden" animate="show" exit="exit">
          {word.split("").map((ch, k) => (
            <motion.span key={k} className="inline-block whitespace-pre"
              variants={{ hidden: { y: "100%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.22, delay: k * 0.008, ease: "easeIn" } } }}
              transition={{ duration: 0.5, delay: k * 0.024, ease }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const B = "inline-flex items-center justify-center whitespace-nowrap rounded-[10px] font-medium transition duration-300 active:scale-[.97]";
const LIME = "bg-lime text-navy hover:-translate-y-0.5 hover:bg-white";
const GHOST_D = "border border-white/25 text-white hover:-translate-y-0.5 hover:bg-white/10";
const NAVY = "bg-navy text-white hover:-translate-y-0.5 hover:bg-slate";

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center bg-lime px-3 text-center text-[12px] leading-none text-navy" style={{ fontFamily: "system-ui, sans-serif" }}>
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a> &middot; not Maven&rsquo;s official site</span>
    </div>
  );
}

function Nav() {
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="fixed inset-x-0 top-7 z-50 border-b border-white/10 bg-navy/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[64px] max-w-[1280px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" aria-label="Back to top"><img src="/m/logo.svg" alt="Maven" width="138" height="32" className="h-6 w-auto lg:h-7" /></a>
        <nav className="hidden items-center gap-7 text-[15px] font-medium text-white md:flex">
          <a href="#line" className="transition hover:text-lime">The 5,000 line</a>
          <a href="#lessons" className="transition hover:text-lime">The 24 lessons</a>
          <a href="#fix" className="transition hover:text-lime">The fix</a>
        </nav>
        <a href={SITE} className={`${B} ml-auto h-10 px-4 text-[14px] ${LIME}`}>maven.com</a>
      </div>
    </motion.header>
  );
}

/* ---------- hero: lessons landing in (or missing from) the sitemap ---------- */
function Pill({ ok }) {
  return ok
    ? <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-2.5 py-1 text-[12px] font-semibold text-navy"><i className="h-1.5 w-1.5 rounded-full bg-navy" />In sitemap</span>
    : <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/15 px-2.5 py-1 text-[12px] font-semibold text-coral"><i className="h-1.5 w-1.5 rounded-full bg-coral" />Not in sitemap</span>;
}
function LessonCard({ l, fixed = false, compact = false }) {
  const ok = fixed || l.inSitemap;
  return (
    <div className="rounded-[12px] border border-black/[.06] bg-white p-4 text-ink shadow-[0_12px_30px_-18px_rgba(8,12,40,.45)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-gray">&#x26A1;&#xFE0E; Free lesson &middot; {day(l.start)}</span>
        <Pill ok={ok} />
      </div>
      <b className={`mt-2 block font-serif font-light leading-[1.2] tracking-[-0.01em] text-navy ${compact ? "text-[18px]" : "text-[20px]"}`}>{l.title}</b>
      <div className="mt-2.5 flex items-center justify-between gap-3 text-[13px] text-gray">
        <span className="truncate">{l.by}</span>
        <span className="tnum shrink-0">{fmt(l.signups)} signed up</span>
      </div>
    </div>
  );
}
function Feed() {
  const order = useMemo(() => [...LESSONS].sort((a, b) => b.signups - a.signups), []);
  const [n, setN] = useState(3);
  useEffect(() => { if (reduced()) return; const t = setInterval(() => setN((x) => (x >= order.length ? 3 : x + 1)), 2000); return () => clearInterval(t); }, [order.length]);
  const shown = order.slice(Math.max(0, n - 3), n).reverse();
  return (
    <div className="w-[min(420px,100%)]">
      <div className="mb-3 flex items-center justify-between text-[13px] text-white/70">
        <span className="font-mono">maven.com/sitemap.xml</span>
        <span className="tnum">{fmt(CAP)} of {fmt(TOTAL)}</span>
      </div>
      <div className="relative flex h-[410px] flex-col gap-3 overflow-hidden [mask-image:linear-gradient(180deg,#000_82%,transparent)]">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((l) => (
            <motion.div key={l.slug} layout initial={{ opacity: 0, y: -24, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.6, ease }}>
              <LessonCard l={l} compact />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => { if (reduced()) return; const t = setInterval(() => setW((x) => (x + 1) % HERO_WORDS.length), 2400); return () => clearInterval(t); }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const sy = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fy = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const line = { hidden: { opacity: 0, y: 36, filter: "blur(10px)" }, show: (k) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1, delay: 0.2 + k * 0.12, ease } }) };
  return (
    <section id="top" ref={ref} className="relative overflow-hidden bg-navy pt-[120px] text-white sm:pt-[140px]">
      <motion.div style={{ y: sy }} aria-hidden className="stripes pointer-events-none absolute inset-x-0 bottom-0 h-[120px] opacity-50 [mask-image:linear-gradient(180deg,transparent,#000)]" />
      <div className="relative mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-5 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1.2fr)_auto] lg:pb-32">
        <div>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.1 }} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-1.5 font-mono text-[12px] text-white/80">
            maven.com/sitemap.xml &middot; checked 6 Dec 2026
          </motion.span>
          <h1 className="mt-6 font-display text-[clamp(46px,7vw,100px)] font-bold leading-[1] tracking-[-0.05em]">
            <motion.span custom={0} variants={line} initial="hidden" animate="show" className="block">Free lessons,</motion.span>
            <motion.span custom={1} variants={line} initial="hidden" animate="show" className="block"><RotatingWord word={HERO_WORDS[w]} /></motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.55, ease }} className="mt-6 max-w-[580px] text-[18px] leading-[1.6] text-white/80">
            maven.com shows {fmt(TOTAL)} free lessons. Its sitemap stops at exactly {fmt(CAP)}, oldest first, so lessons created since about mid-November are left out: {MISSING.length} of the {LESSONS.length} on the Free lessons page today, with {fmt(MISSING_SIGNUPS)} people already signed up for them.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#lessons" className={`${B} h-[52px] px-7 text-[16px] ${LIME}`}>Check the 24 lessons</a>
            <a href="#fix" className={`${B} h-[52px] px-7 text-[16px] ${GHOST_D}`}>See the fix</a>
          </motion.div>
        </div>
        <motion.div style={{ y: fy }} initial={{ opacity: 0, y: 40, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.4, ease }} className="justify-self-center lg:justify-self-end">
          <Feed />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- marquee: the lessons' own share images ---------- */
function Marquee() {
  const row = [...LESSONS, ...LESSONS];
  return (
    <section aria-label="Lesson share images" className="overflow-hidden bg-navy pb-20">
      <div className="flex w-max gap-4 [animation:ticker_90s_linear_infinite] hover:[animation-play-state:paused]">
        {row.map((l, k) => (
          <a key={k} href={`https://maven.com/p/${l.slug}`} aria-hidden={k >= LESSONS.length} tabIndex={k >= LESSONS.length ? -1 : 0} className="group relative block w-[300px] shrink-0 overflow-hidden rounded-[14px] sm:w-[380px]">
            <img src={`/m/og/${l.slug}.jpg`} alt={k < LESSONS.length ? l.title : ""} loading="lazy" className="aspect-[800/420] w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
            {!l.inSitemap && <span className="absolute right-3 top-3 rounded-full bg-navy/80 px-2.5 py-1 text-[11px] font-semibold text-coral backdrop-blur">Not in sitemap</span>}
          </a>
        ))}
      </div>
      <p className="mt-6 text-center text-[13px] text-white/45">Share images of the 24 lessons on maven.com/lightning-lessons, 6 Dec 2026.</p>
    </section>
  );
}

/* ---------- the wow: the 5,000 line ---------- */
function Line({ fixed, setFixed }) {
  const cells = Math.ceil(TOTAL / 10);
  const capCell = CAP / 10;
  return (
    <section id="line" className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:items-end">
        <Reveal>
          <h2 className="font-serif text-[clamp(36px,4.8vw,64px)] font-extralight leading-[1.02] tracking-[-0.04em] text-navy">Every lesson after number 5,000 is invisible to the sitemap.</h2>
          <p className="mt-5 max-w-[520px] text-[17px] leading-[1.65] text-gray">The sitemap lists {fmt(CAP)} lesson URLs, sorted by when they were created, and none has a &lt;lastmod&gt; date. A random sample of 30 ran from Oct 2024 to Nov 18, 2026; none started after today. Google can still find a lesson through links, but a free lesson is only live for a week or two, so how fast it&rsquo;s found matters.</p>
        </Reveal>
        <Reveal delay={0.08} className="rounded-[18px] bg-white p-5 shadow-[0_20px_50px_-30px_rgba(8,12,40,.4)] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[14px] font-medium text-navy">{fmt(TOTAL)} free lessons, one square per 10</span>
            <div className="inline-grid grid-cols-2 gap-1 rounded-[10px] bg-mist p-1">
              {[["Today", false], ["Fixed", true]].map(([t, v]) => (
                <button key={t} onClick={() => setFixed(v)} aria-pressed={fixed === v} className={`h-9 rounded-[8px] px-4 text-[14px] font-medium transition ${fixed === v ? "bg-navy text-white" : "text-navy hover:bg-white"}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="mt-5 grid gap-[3px]" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(9px, 1fr))" }} aria-label={fixed ? "All lessons listed across two sitemap files" : "5,000 lessons listed, 466 not listed"}>
            {Array.from({ length: cells }, (_, i) => {
              const over = i >= capCell;
              return (
                <motion.i key={i} className="block aspect-square rounded-[2px]"
                  animate={{ backgroundColor: over ? (fixed ? "#cdff92" : "#ff7a6b") : (fixed && i < capCell ? "#080c28" : "#c9d0e3"), scale: over && !fixed ? [1, 1.25, 1] : 1 }}
                  transition={{ duration: 0.5, delay: over ? (i - capCell) * 0.012 : fixed ? (i % 60) * 0.004 : 0 }} />
              );
            })}
          </div>
          <div className="tnum mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-gray">
            {fixed ? <>
              <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[2px] bg-navy align-middle" />lessons-1.xml, newest {fmt(CAP)}</span>
              <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[2px] bg-lime align-middle" />lessons-2.xml, the other {fmt(TOTAL - CAP)}</span>
            </> : <>
              <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[2px] bg-[#c9d0e3] align-middle" />In sitemap.xml: {fmt(CAP)}</span>
              <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[2px] bg-coral align-middle" />Left out: {fmt(TOTAL - CAP)}, and every new lesson</span>
            </>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Lessons({ fixed, setFixed }) {
  const [view, setView] = useState("missing");
  const list = useMemo(() => {
    const l = view === "all" ? LESSONS : view === "missing" ? MISSING : LESSONS.filter((x) => x.inSitemap);
    return [...l].sort((a, b) => b.signups - a.signups);
  }, [view]);
  return (
    <section id="lessons" className="bg-mist py-20 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-[640px]">
            <h2 className="font-serif text-[clamp(36px,4.8vw,64px)] font-extralight leading-[1.02] tracking-[-0.04em] text-navy">The 24 lessons on your Free lessons page today.</h2>
            <p className="mt-5 text-[17px] leading-[1.65] text-gray">Each one checked against maven.com/sitemap.xml. The missing ones include the most-signed-up lesson on the page, with 2,614 people registered.</p>
          </Reveal>
          <Reveal delay={0.06} className="grid grid-cols-3 gap-3 lg:w-[460px]">
            {[["Missing", MISSING.length], ["Signed up", fmt(MISSING_SIGNUPS)], ["Listed", LESSONS.length - MISSING.length]].map(([k, v]) => (
              <div key={k} className="rounded-[14px] bg-white p-4"><b className="tnum block font-display text-[30px] font-bold leading-none tracking-[-0.04em] text-navy">{fixed && k === "Missing" ? 0 : fixed && k === "Listed" ? LESSONS.length : v}</b><span className="mt-1.5 block text-[13px] text-gray">{k === "Signed up" ? "signed up for missing ones" : k}</span></div>
            ))}
          </Reveal>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-2">
          {[["missing", `Not in sitemap (${MISSING.length})`], ["listed", `In sitemap (${LESSONS.length - MISSING.length})`], ["all", `All ${LESSONS.length}`]].map(([k, t]) => (
            <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={`${B} h-10 px-4 text-[14px] ${view === k ? "bg-navy text-white" : "bg-white text-navy hover:bg-lime"}`}>{t}</button>
          ))}
          <button onClick={() => setFixed((f) => !f)} role="switch" aria-checked={fixed} className="ml-auto inline-flex items-center gap-3 text-[14px] font-medium text-navy">
            <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition ${fixed ? "bg-navy" : "bg-black/15"}`}><span className={`h-5 w-5 rounded-full bg-white shadow transition ${fixed ? "translate-x-5 bg-lime" : ""}`} /></span>
            With the fix
          </button>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((l) => (
              <motion.a layout key={l.slug} href={`https://maven.com/p/${l.slug}`} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.35, ease }} className="block transition hover:-translate-y-0.5">
                <LessonCard l={l} fixed={fixed} />
              </motion.a>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ---------- the fix ---------- */
const INDEX = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>https://maven.com/sitemaps/pages.xml</loc></sitemap>
  <sitemap><loc>https://maven.com/sitemaps/courses.xml</loc></sitemap>
  <sitemap><loc>https://maven.com/sitemaps/lessons-1.xml</loc></sitemap>
  <sitemap><loc>https://maven.com/sitemaps/lessons-2.xml</loc></sitemap>
</sitemapindex>`;
const QUERY = `# wherever sitemap.xml is built today (likely a LIMIT 5000)
PAGE = 5000

def lesson_sitemap(page: int):
    rows = (Lesson.query
            .filter(Lesson.is_public)
            .order_by(Lesson.created_at.desc())   # newest first
            .offset((page - 1) * PAGE)
            .limit(PAGE))
    return [{"loc": f"https://maven.com/p/{r.slug}",
             "lastmod": r.updated_at.date().isoformat()} for r in rows]

def lesson_pages():                # how many lessons-N.xml files to list
    return math.ceil(Lesson.query.filter(Lesson.is_public).count() / PAGE)`;
const CHECK = `# CI: fail the deploy if the sitemap falls behind the site
listed=$(curl -s https://maven.com/sitemap.xml | grep -o 'maven.com/p/' | wc -l)
newest=$(curl -s https://maven.com/lightning-lessons | grep -o '/p/[0-9a-f]\\{6\\}' | head -1)
curl -s https://maven.com/sitemap.xml | grep -q "$newest" || { echo "newest lesson $newest missing ($listed listed)"; exit 1; }`;

function Code({ title, code, note }) {
  const [ok, setOk] = useState(false);
  return (
    <Reveal className="flex min-w-0 flex-col overflow-hidden rounded-[16px] bg-navy text-white">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
        <b className="text-[14px] font-semibold">{title}</b>
        <button onClick={() => navigator.clipboard?.writeText(code).then(() => { setOk(true); setTimeout(() => setOk(false), 1400); })} className={`${B} h-8 px-3 text-[13px] ${ok ? "bg-lime text-navy" : "border border-white/20 hover:bg-white/10"}`}>{ok ? "Copied" : "Copy"}</button>
      </div>
      <pre className="flex-1 overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.65] text-white/85">{code}</pre>
      {note && <p className="border-t border-white/10 px-5 py-3 text-[13px] leading-[1.5] text-white/55">{note}</p>}
    </Reveal>
  );
}
function Fix() {
  return (
    <section id="fix" className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
      <Reveal className="max-w-[760px]">
        <h2 className="font-serif text-[clamp(36px,4.8vw,64px)] font-extralight leading-[1.02] tracking-[-0.04em] text-navy">The fix is one index file and a sort order.</h2>
        <p className="mt-5 text-[17px] leading-[1.65] text-gray">Split lessons into files of 5,000 (the protocol allows up to 50,000 per file), newest first, with a lastmod on each URL, and list the files in a sitemap index. Then add a check so the sitemap can&rsquo;t quietly fall behind again. I can&rsquo;t see your code, so the query is a sketch of the likely spot, not a diagnosis.</p>
      </Reveal>
      <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Code title="sitemap.xml becomes an index" code={INDEX} note="Submit the index once in Search Console; new lesson files are picked up from it." />
        <Code title="Lessons, newest first, in pages" code={QUERY} note="Your stack is Python + FastAPI per the job post; the same shape works in Next.js." />
      </div>
      <div className="mt-5"><Code title="A check that would have caught it" code={CHECK} /></div>
    </section>
  );
}

function Me() {
  return (
    <section className="bg-navy text-white">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:py-24">
        <Reveal>
          <h3 className="font-display text-[clamp(34px,4.4vw,60px)] font-bold leading-[1] tracking-[-0.05em]">I&rsquo;m Dhruv.</h3>
          <p className="mt-6 max-w-[580px] text-[17px] leading-[1.65] text-white/75">I&rsquo;m applying for the Growth Lead role. Your post says Lightning Lessons brought in 225K new leads in the first half of the year, so every lesson search can find is reach. I&rsquo;ve done 2 years of SEO, paid ads, 2 years of video editing, and 5 years of building with TypeScript, React, Next.js, Node and Python, including Soul Yatri&rsquo;s backend and its AI calling agent. I live in India, and I can join immediately.</p>
        </Reveal>
        <Reveal delay={0.08} className="flex flex-col justify-end gap-3 sm:flex-row lg:flex-col lg:items-start">
          <a href="https://dhruvpaleja.vercel.app" className={`${B} h-[52px] px-7 text-[16px] ${LIME}`}>See my work</a>
          <a href={REPO} className={`${B} h-[52px] px-7 text-[16px] ${GHOST_D}`}>This page&rsquo;s code</a>
        </Reveal>
      </div>
      <div aria-hidden className="stripes h-10 opacity-40" />
    </section>
  );
}

export default function App() {
  useSmoothScroll();
  const [fixed, setFixed] = useState(false);
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Line fixed={fixed} setFixed={setFixed} />
        <Lessons fixed={fixed} setFixed={setFixed} />
        <Fix />
        <Me />
      </main>
      <footer className="mx-auto max-w-[1280px] px-5 py-10 text-[13px] leading-[1.6] text-gray sm:px-8">
        Unsolicited concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a>, not affiliated with Maven. The logo, fonts, lesson titles and share images belong to Maven and its instructors. Sitemap and lesson data checked 6 Dec 2026. Lesson links go to maven.com.
      </footer>
    </>
  );
}

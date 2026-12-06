import { AnimatePresence, animate, motion, useScroll, useTransform } from "framer-motion";
import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";

const ease = [0.22, 1, 0.36, 1];
const SITE = "https://www.ferry.health";
const REPO = "https://github.com/dhruvpaleja/ferry-by-dhruv";
const WORDS = ["booked.", "scheduled.", "in-network.", "kept."];
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const money = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}K` : `$${Math.round(n)}`);

/* ---------- motion helpers ---------- */
function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.1 });
    let id = 0;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#") return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -90 }); }
    };
    document.addEventListener("click", onClick);
    return () => { cancelAnimationFrame(id); lenis.destroy(); document.removeEventListener("click", onClick); };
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

const B = "inline-flex items-center justify-center whitespace-nowrap rounded-[14px] font-semibold transition duration-300 active:scale-[.97]";
const SZ = "h-[52px] px-6 text-[16px]";
const FILL = "bg-green text-white hover:-translate-y-0.5 hover:bg-[#258670]";
const MINT = "bg-mint text-night hover:-translate-y-0.5 hover:bg-[#8be0cc]";
const GHOST = "border border-white/30 text-white hover:-translate-y-0.5 hover:bg-white/10";

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center border-b border-white/10 bg-[#0b0b0c] px-3 text-center text-[12px] leading-none text-white/80" style={{ fontFamily: "system-ui, sans-serif" }}>
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="text-white underline underline-offset-2">Dhruv Paleja</a> &middot; not Ferry Health&rsquo;s official site</span>
    </div>
  );
}

function Logo({ dark }) {
  return (
    <span className={`flex items-center gap-2 text-[21px] tracking-[-0.02em] ${dark ? "text-ink" : "text-white"}`}>
      <img src="icon.png" alt="" width="28" height="28" className="h-7 w-7 rounded-[8px]" />
      <span><b className="font-semibold">Ferry</b><span className="font-normal opacity-90">Health</span></span>
    </span>
  );
}

function Nav() {
  const [s, setS] = useState(false);
  useEffect(() => { const on = () => setS(window.scrollY > 40); on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on); }, []);
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}
      className={`fixed inset-x-0 top-7 z-50 transition-colors duration-300 ${s ? "bg-cream/85 shadow-[0_1px_0_#e6e3da] backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" aria-label="Ferry Health, top"><Logo dark={s} /></a>
        <span className={`hidden rounded-full px-3 py-1 text-[13px] font-semibold sm:inline ${s ? "bg-pale text-pine" : "bg-white/10 text-white/85"}`}>for health systems</span>
        <nav className={`ml-auto hidden items-center gap-7 text-[15px] font-semibold md:flex ${s ? "text-mu" : "text-white/75"}`}>
          <a href="#math" className={`transition ${s ? "hover:text-ink" : "hover:text-white"}`}>The math</a>
          <a href="#proof" className={`transition ${s ? "hover:text-ink" : "hover:text-white"}`}>Proof</a>
        </nav>
        <a href={SITE} className={`${B} ml-auto h-11 px-5 text-[15px] md:ml-0 ${FILL}`}>Get in touch</a>
      </div>
    </motion.header>
  );
}

/* ---------- hero ---------- */
function RotatingWord({ word }) {
  return (
    <span className="relative inline-block h-[1.12em] overflow-hidden align-top text-mint">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-flex" initial="hidden" animate="show" exit="exit">
          {word.split("").map((ch, k) => (
            <motion.span key={k} className="inline-block whitespace-pre"
              variants={{ hidden: { y: "100%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.22, delay: k * 0.008, ease: "easeIn" } } }}
              transition={{ duration: 0.5, delay: k * 0.022, ease }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// Ferry's own demo conversation, from ferry.health
const CHAT = [
  { me: false, t: "Hi John, this is Kara from Ferry Health. Can I help you schedule your cardiology appointment?" },
  { me: true, t: "That was quick! Yes please \u{1F64F}" },
  { me: false, t: "Hi John, we called 7 provider offices for you and found some great in-network options with openings soon:", card: "options" },
  { me: true, t: "Dr. Harvey looks great, I’m free any afternoon after 4pm." },
  { me: false, t: "You’re booked for the next Friday at 4:30pm! Here are your details:", card: "booked" },
];
function Chat() {
  const [n, setN] = useState(0);
  const [typing, setTyping] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    let alive = true;
    const timers = [];
    const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)));
    (async () => {
      while (alive) {
        setN(0); await wait(700);
        for (let i = 0; i < CHAT.length && alive; i++) {
          if (!CHAT[i].me) { setTyping(true); await wait(1100); setTyping(false); }
          setN(i + 1); await wait(CHAT[i].card ? 2300 : 1500);
        }
        await wait(3500);
      }
    })();
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, []);
  useEffect(() => { const el = box.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [n, typing]);
  return (
    <div className="mx-auto w-full max-w-[360px] rounded-[48px] bg-[#111] p-[10px] shadow-[0_50px_100px_-40px_rgba(0,0,0,.7)]">
      <div className="overflow-hidden rounded-[39px] bg-white text-ink">
        <div className="flex items-center justify-between px-7 pt-4 text-[14px] font-semibold"><span>9:41</span><span className="flex gap-1"><i className="h-2.5 w-4 rounded-sm bg-ink" /></span></div>
        <div className="flex flex-col items-center gap-1 border-b border-black/5 pb-3 pt-2">
          <img src="icon.png" alt="" className="h-11 w-11 rounded-[12px]" />
          <span className="text-[13px] font-semibold text-ink/80">Ferry Health</span>
        </div>
        <div ref={box} className="h-[430px] space-y-2.5 overflow-hidden px-4 py-4 text-[14.5px] leading-[1.38]">
          <AnimatePresence initial={false}>
            {CHAT.slice(0, n).map((m, k) => (
              <motion.div key={k} layout initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4, ease }} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[82%]">
                  <p className={`rounded-[18px] px-3.5 py-2 ${m.me ? "bg-[#0a84ff] text-white" : "bg-[#eef0ef] text-ink"}`}>{m.t}</p>
                  {m.card === "options" && (
                    <div className="mt-1.5 overflow-hidden rounded-[16px] border border-black/5 bg-white shadow-sm">
                      <div className="flex items-center gap-2 bg-pale px-3 py-2.5"><img src="icon.png" alt="" className="h-6 w-6 rounded-[6px]" /><span className="text-[13px] font-semibold">View appointment options</span></div>
                      <span className="block px-3 py-1.5 text-[12px] text-mu">ferry.health</span>
                    </div>
                  )}
                  {m.card === "booked" && (
                    <div className="mt-1.5 rounded-[16px] bg-[#eef0ef] px-3.5 py-2.5 text-[13px] leading-[1.45]">
                      <b className="block">John Williamson</b>200 Brighton Ave, SF<br />Follow-up with Cardiologist<br /><span className="text-mu">Aetna - Gold</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {typing && (
              <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex">
                <span className="flex gap-1 rounded-[18px] bg-[#eef0ef] px-3.5 py-3">
                  {[0, 1, 2].map((i) => <i key={i} className="h-2 w-2 rounded-full bg-ink/50" style={{ animation: `dots 1s ${i * 0.15}s infinite` }} />)}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => { if (reduced()) return; const t = setInterval(() => setW((x) => (x + 1) % WORDS.length), 2500); return () => clearInterval(t); }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const by = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const py = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const line = { hidden: { opacity: 0, y: 36, filter: "blur(10px)" }, show: (k) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1, delay: 0.2 + k * 0.12, ease } }) };
  return (
    <section ref={ref} id="top" className="relative overflow-hidden bg-deep pt-[120px] text-white sm:pt-[150px]">
      <motion.img style={{ y: by }} src="bay.jpg" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[.16] mix-blend-luminosity" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_30%,rgba(117,215,192,.14),transparent)]" />
      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-14 px-5 pb-28 sm:px-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:pb-36">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.1 }} className="text-[15px] font-semibold text-mint">For health systems and payers</motion.p>
          <h1 className="mt-4 font-serif text-[clamp(46px,7vw,98px)] font-bold leading-[1] tracking-[-0.05em]">
            <motion.span custom={0} variants={line} initial="hidden" animate="show" className="block">Every referral,</motion.span>
            <motion.span custom={1} variants={line} initial="hidden" animate="show" className="block whitespace-nowrap"><RotatingWord word={WORDS[w]} /></motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.55, ease }} className="mt-6 max-w-[540px] text-[18px] font-medium leading-[1.6] text-white/80">
            When you refer a patient, Ferry makes sure the visit actually happens: it handles the back and forth with provider offices and books the appointment. Below, what that is worth to your system, in your own numbers.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#math" className={`${B} ${SZ} ${MINT}`}>Run your numbers</a>
            <a href="#proof" className={`${B} ${SZ} ${GHOST}`}>What your teams say</a>
          </motion.div>
        </div>
        <motion.div style={{ y: py }} initial={{ opacity: 0, y: 40, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.35, ease }}>
          <Chat />
          <p className="mt-4 text-center text-[13px] text-white/60">Ferry&rsquo;s own demo conversation, replayed</p>
        </motion.div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-[60px] w-full sm:h-[110px]"><path d="M0 120 L0 40 Q720 -40 1440 40 L1440 120 Z" fill="#fefbf4" /></svg>
    </section>
  );
}

/* ---------- marquee: their portraits and their patients' words ---------- */
const QUOTES = [
  ["Ferry is truly a game changer", "Pulmonology"], ["This is so incredibly helpful", "Cardiology"],
  ["Booking the appointment was as easy as it could have possibly been.", "Mammogram"], ["Ferry helped me not delay the preventative care I needed", "Orthopedic surgery"],
  ["All I can say is Ferry has been a life saver for helping me get my health back in order", "Primary care"],
  ["I would recommend Ferry to anyone and everyone who needs to seek scheduled care", "Physical therapy"],
  ["It's truly been a headache trying to find someone on my own", "Gastroenterology"],
];
function Marquee() {
  const faces = Array.from({ length: 11 }, (_, i) => `p/t${i + 1}.webp`);
  const r1 = [...faces, ...faces], r2 = [...QUOTES, ...QUOTES];
  return (
    <section aria-label="What patients say" className="relative overflow-hidden py-16">
      <div className="flex w-max gap-4 [animation:ticker_60s_linear_infinite]">
        {r1.map((src, k) => (
          <div key={k} className="h-[150px] w-[150px] shrink-0 overflow-hidden rounded-full bg-pale sm:h-[170px] sm:w-[170px]" aria-hidden="true">
            <img src={src} alt="" loading="lazy" className="h-full w-full object-contain object-bottom pt-3" />
          </div>
        ))}
      </div>
      <div className="mt-5 flex w-max gap-4 [animation:ticker-r_80s_linear_infinite] hover:[animation-play-state:paused]">
        {r2.map(([q, s], k) => (
          <figure key={k} aria-hidden={k >= QUOTES.length} className="w-[320px] shrink-0 rounded-[22px] border border-line bg-white p-5">
            <blockquote className="font-serif text-[19px] leading-[1.35]">&ldquo;{q}&rdquo;</blockquote>
            <figcaption className="mt-3 text-[13px] font-semibold text-green">{s}</figcaption>
          </figure>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-cream sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-cream sm:w-28" />
      <p className="mx-auto mt-6 max-w-[1240px] px-5 text-[14px] text-mu sm:px-8">Portraits and quotes from ferry.health&rsquo;s &ldquo;What patients say&rdquo;.</p>
    </section>
  );
}

/* ---------- the wow: a calculator a buyer can feel ---------- */
const FIELDS = [
  { k: "r", label: "Outbound referrals per month", min: 100, max: 20000, step: 100, def: 3000, show: (v) => fmt(v), note: "Use the number from your referral reports." },
  { k: "l", label: "Share that never get scheduled", min: 5, max: 60, step: 1, def: 30, show: (v) => `${v}%`, note: "Your estimate. Placeholder until you swap in yours." },
  { k: "v", label: "Average value of a completed visit", min: 50, max: 2000, step: 25, def: 300, show: (v) => `$${fmt(v)}`, note: "Placeholder. Swap in your own figure." },
  { k: "f", label: "Of those, share Ferry gets booked", min: 10, max: 90, step: 5, def: 50, show: (v) => `${v}%`, note: "An assumption to test in a pilot." },
  { k: "h", label: "Case-manager hours saved per hand-off", min: 0, max: 4, step: 0.5, def: 2, show: (v) => `${v} h`, note: "“It saves me two hours of work”: a case manager on ferry.health." },
];
const readHash = () => {
  const o = Object.fromEntries(FIELDS.map((f) => [f.k, f.def]));
  if (typeof location === "undefined") return o;
  new URLSearchParams(location.hash.slice(1)).forEach((v, k) => { const f = FIELDS.find((x) => x.k === k); if (f && !isNaN(+v)) o[k] = Math.min(f.max, Math.max(f.min, +v)); });
  return o;
};
function Count({ value, format }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => { const c = animate(prev.current, value, { duration: 0.6, ease, onUpdate: setShown }); prev.current = value; return () => c.stop(); }, [value]);
  return <>{format(shown)}</>;
}
function Calculator() {
  const [s, setS] = useState(readHash);
  const [copied, setCopied] = useState(false);
  useEffect(() => { const q = new URLSearchParams(Object.entries(s)).toString(); history.replaceState(null, "", `#${q}`); }, [s]);
  const lost = s.r * 12 * (s.l / 100);
  const back = lost * (s.f / 100);
  const dollars = back * s.v;
  const hours = lost * s.h;
  const sched = 100 - s.l, rec = s.l * (s.f / 100), still = s.l - rec;
  const copy = async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ } };
  return (
    <section id="math" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
      <Reveal as="h2" className="max-w-[860px] font-serif text-[clamp(36px,5vw,64px)] font-bold leading-[1.02] tracking-[-0.04em]">How many of your referrals never become a visit?</Reveal>
      <Reveal delay={0.08} as="p" className="mt-5 max-w-[620px] text-[18px] leading-[1.6] text-mu">A buyer can&rsquo;t feel &ldquo;AI concierge navigation&rdquo;. They can feel a number. Move the sliders to your size; the link keeps your numbers, so a rep can send it after a call.</Reveal>
      <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Reveal className="rounded-[28px] border border-line bg-white p-6 sm:p-8">
          <div className="space-y-7">
            {FIELDS.map((f) => {
              const p = ((s[f.k] - f.min) / (f.max - f.min)) * 100;
              return (
                <label key={f.k} className="block">
                  <span className="flex items-baseline justify-between gap-4"><span className="text-[16px] font-semibold">{f.label}</span><b className="shrink-0 whitespace-nowrap font-serif text-[22px] text-pine">{f.show(s[f.k])}</b></span>
                  <input type="range" className="sl mt-2" min={f.min} max={f.max} step={f.step} value={s[f.k]} style={{ "--p": `${p}%` }}
                    onChange={(e) => setS((o) => ({ ...o, [f.k]: +e.target.value }))} aria-label={f.label} />
                  <span className="block text-[13px] text-mu">{f.note}</span>
                </label>
              );
            })}
          </div>
        </Reveal>
        <Reveal delay={0.08} className="flex flex-col rounded-[28px] bg-pine p-6 text-white sm:p-8">
          <span className="text-[15px] font-semibold text-mint">What comes back each year</span>
          <span className="mt-3 font-serif text-[clamp(56px,7vw,92px)] font-bold leading-none tracking-[-0.04em]"><Count value={dollars} format={money} /></span>
          <span className="mt-2 text-[16px] text-white/75">in visits that were referred but never happened, now booked</span>
          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[18px] bg-white/10">
            <div className="bg-pine p-4"><b className="block font-serif text-[30px]"><Count value={back} format={fmt} /></b><span className="text-[14px] text-white/70">extra completed visits</span></div>
            <div className="bg-pine p-4"><b className="block font-serif text-[30px]"><Count value={hours} format={fmt} /></b><span className="text-[14px] text-white/70">case-manager hours freed</span></div>
          </div>
          <div className="mt-8">
            <div className="flex h-4 overflow-hidden rounded-full bg-white/10">
              <motion.span animate={{ width: `${sched}%` }} transition={{ duration: 0.6, ease }} className="h-full bg-white/80" />
              <motion.span animate={{ width: `${rec}%` }} transition={{ duration: 0.6, ease }} className="h-full bg-mint" />
              <motion.span animate={{ width: `${still}%` }} transition={{ duration: 0.6, ease }} className="h-full bg-[#ce181c]/80" />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-white/75">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-white/80" />scheduled today {sched}%</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-mint" />booked back by Ferry {rec.toFixed(0)}%</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#ce181c]/80" />still lost {still.toFixed(0)}%</span>
            </div>
          </div>
          <div className="mt-auto flex flex-col gap-3 pt-10 sm:flex-row">
            <button type="button" onClick={copy} className={`${B} ${SZ} ${MINT}`}>{copied ? "Link copied" : "Copy link with these numbers"}</button>
            <a href={SITE} className={`${B} ${SZ} ${GHOST}`}>Talk to Ferry</a>
          </div>
        </Reveal>
      </div>
      <Reveal delay={0.1} as="p" className="mt-5 text-[14px] text-mu">Every default is a placeholder, not a Ferry figure. The math: referrals &times; 12 &times; share lost &times; share Ferry books back &times; visit value. Hours: lost referrals &times; hours per hand-off.</Reveal>
    </section>
  );
}

/* ---------- proof, in their customers' words ---------- */
const PROOF = [
  ["Ferry makes it easy for my patients to find & schedule their follow-up care. My patients are no longer coming back to me 6 months later saying ‘I never heard from that specialist’s office.’", "Primary Care Physician", "Top 50 Health System"],
  ["Every time I hand off a case to Ferry, it saves me two hours of work.", "Case Manager", "Top 75 Health System"],
  ["What used to take our members hours of phone calls now happens entirely through Ferry. The experience we’ve built with Ferry feels magical.", "Adam Stevenson", "President, Thatch"],
];
function Proof() {
  return (
    <section id="proof" className="bg-pale py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal as="h2" className="max-w-[820px] font-serif text-[clamp(34px,4.6vw,60px)] font-bold leading-[1.04] tracking-[-0.04em]">The people who&rsquo;d sign off on it already said it.</Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PROOF.map(([q, who, org], k) => (
            <Reveal key={who} delay={k * 0.08} className={`flex flex-col rounded-[26px] p-7 ${k === 1 ? "bg-pine text-white" : "bg-white"}`}>
              <blockquote className={`font-serif leading-[1.35] ${k === 1 ? "text-[28px]" : "text-[20px]"}`}>&ldquo;{q}&rdquo;</blockquote>
              <span className={`mt-auto block pt-6 text-[15px] font-semibold ${k === 1 ? "text-mint" : "text-green"}`}>{who}</span>
              <span className={`block text-[14px] ${k === 1 ? "text-white/70" : "text-mu"}`}>{org}</span>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1} as="p" className="mt-6 text-[14px] text-mu">All three quotes are from ferry.health&rsquo;s health systems and payers sections.</Reveal>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Reveal className="rounded-[28px] border border-line bg-white p-8 sm:p-10">
          <h3 className="font-serif text-[clamp(28px,3vw,40px)] font-bold leading-[1.05] tracking-[-0.03em]">Why this page</h3>
          <p className="mt-4 text-[17px] leading-[1.6] text-mu">ferry.health opens with one demo for everyone. A health-system buyer scrolls past it to find their part and finds strong testimonials, but no number of their own. This page gives them one, in Ferry&rsquo;s type and colours, and the calculator&rsquo;s link is something a rep can send after every call.</p>
        </Reveal>
        <Reveal delay={0.08} className="rounded-[28px] bg-night p-8 text-white sm:p-10">
          <h3 className="font-serif text-[clamp(28px,3vw,40px)] font-bold leading-[1.05] tracking-[-0.03em]">I&rsquo;m Dhruv.</h3>
          <p className="mt-4 text-[16px] leading-[1.6] text-white/75">5 years building web apps (TypeScript, React, Next.js, Node, Python), plus SEO, paid ads and 2 years of video editing. At Soul Yatri I work on the backend, including an AI calling agent, which is close to what Ferry&rsquo;s navigators do on the phone. Remote, and I can join immediately.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="https://dhruvpaleja.vercel.app" className={`${B} h-12 px-5 text-[15px] ${MINT}`}>See my work</a>
            <a href={REPO} className={`${B} h-12 px-5 text-[15px] ${GHOST}`}>This page&rsquo;s code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Calculator />
        <Proof />
        <Me />
      </main>
      <footer className="mx-auto max-w-[1240px] border-t border-line px-5 py-10 text-[13px] leading-[1.6] text-mu sm:px-8">
        Unsolicited concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a>, not affiliated with Ferry Health. The demo conversation, portraits, quotes, illustration and icon come from ferry.health and belong to Ferry Health, Inc. Calculator defaults are placeholders, not Ferry figures. Checked 6 Dec 2026.
      </footer>
    </>
  );
}

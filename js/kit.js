// Small helpers used by the page.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const map = (list, f) => list.map(f).join('');
// How far an element has travelled: 0 when its top meets the bottom of the window, 1 when its bottom leaves the top.
const through = el => { const r = el.getBoundingClientRect(); return clamp((innerHeight - r.top) / (innerHeight + r.height)); };
// How far a tall section with a sticky child has been scrolled, 0 to 1.
const pinned = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
// Adds .in when an element comes into view. Without motion everything is .in from the start.
function reveal(sel, margin = '0px 0px -12% 0px') {
  const els = $$(sel);
  if (still) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: margin });
  els.forEach(e => io.observe(e));
}
// Runs f once per frame while the page scrolls or resizes, and once now.
function onScroll(f) {
  let q = false; const go = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; f(); }); } };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); f();
}

// The warehouse animation: cartons ride a belt, get scanned, and leave at one of three lanes:
// sorted down a chute, put away in a rack, or carried off by a robot.
function warehouse(cv) {
  const x = cv.getContext('2d'), css = n => getComputedStyle(cv).getPropertyValue(n).trim();
  const ink = css('--ink'), acc = css('--acc'), belt = css('--me'), page = css('--page'), S = 34, BY = 58;
  let W, H, D, cx, k, boxes = [], rack = [], bot = { x: 0, load: 0, t: 0 }, clock = 0, next = 0, n = 0, flash = 0, side = 0, last = 0, on = false;
  const size = () => { D = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; cx = [W / 6, W / 2, W * 5 / 6]; k = Math.min(1, W / 900); };
  const cols = 4, rows = 3, slot = i => { const g = S * Math.max(k, .62) + 10; return [cx[1] + (i % cols - 1.5) * g, H - 24 - Math.floor(i / cols) * g - g / 2 + 4]; };
  const step = dt => {
    clock += dt; flash = Math.max(0, flash - dt * 3); const v = 150 * Math.max(k, .6);
    if (clock > next) { next = clock + 1.35; boxes.push({ x: -S, y: BY, lane: [0, 1, 2][n % 3], n: n++, s: 'belt' }); }
    for (const b of boxes) {
      if (b.s === 'belt') { const was = b.x; b.x += v * dt; if (was < W * .05 && b.x >= W * .05) flash = 1; if (b.x >= cx[b.lane]) { b.x = cx[b.lane]; b.s = 'drop'; if (b.lane === 0) b.side = (side = !side) ? -1 : 1; if (b.lane === 1) { if (rack.length === cols * rows) rack = []; b.to = slot(rack.length); rack.push(0); b.r = rack; b.ri = rack.length - 1; } } }
      else if (b.lane === 0) { b.y += v * dt; const t = clamp((b.y - BY - 60) / 90); b.x = cx[0] + b.side * 62 * Math.max(k, .5) * t * t * (3 - 2 * t); if (b.y > H + S) b.s = 'gone'; }
      else if (b.lane === 1) { b.y = Math.min(b.to[1], b.y + v * dt); b.x += Math.sign(b.to[0] - b.x) * Math.min(Math.abs(b.to[0] - b.x), b.y > H - 190 ? v * 1.4 * dt : 0); if (b.y === b.to[1] && b.x === b.to[0]) { b.r[b.ri] = 1; b.s = 'gone'; } }
      else { b.y += v * dt; if (b.y >= H - 62) { bot.load = 1; bot.t = 0; b.s = 'gone'; } }
    }
    boxes = boxes.filter(b => b.s !== 'gone');
    if (bot.load) { bot.t += dt; const T = 1.5, far = W / 6 - 34; bot.x = bot.t < T ? ease(bot.t / T) * far : (1 - ease(Math.min(1, (bot.t - T) / T))) * far; bot.has = bot.t < T; if (bot.t > T * 2) bot.load = bot.x = 0; } else bot.has = false;
  };
  const ease = t => t * t * (3 - 2 * t);
  const box = (a, b) => { const s = S * Math.max(k, .62); x.fillStyle = '#c69b66'; x.beginPath(); x.roundRect(a - s / 2, b - s / 2, s, s, 3); x.fill(); x.fillStyle = '#dcb988'; x.fillRect(a - s * .09, b - s / 2, s * .18, s); x.fillStyle = '#fff'; x.fillRect(a + s * .14, b + s * .1, s * .26, s * .24); };
  const lane = (a, b, c, d, w) => { x.strokeStyle = belt; x.lineWidth = w; x.lineCap = 'butt'; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a, b + (d - b) * .55, c, b + (d - b) * .25, c, d); x.stroke(); };
  const draw = () => {
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); const w = 50 * Math.max(k, .68), f = 62 * Math.max(k, .5);
    for (const s of [-1, 1]) lane(cx[0], BY + 40, cx[0] + s * f, H, w);
    x.fillStyle = belt; x.fillRect(cx[0] - w / 2, BY, w, 60); x.fillRect(cx[1] - w / 2, BY, w, H - BY - 175); x.fillRect(cx[2] - w / 2, BY, w, H - BY - 90); x.fillRect(0, BY - w / 2, cx[2] + w / 2, w);
    x.fillStyle = ink; x.globalAlpha = .16; for (let a = (clock * 150 * Math.max(k, .6)) % 18 - 18; a < cx[2] + w / 2; a += 18) if (a > 0) x.fillRect(a, BY - w / 2, 2, w); x.globalAlpha = 1;
    const [r0x, r0y] = slot(0), g = S * Math.max(k, .62) + 10; x.fillStyle = ink; for (let r = 0; r <= rows; r++) x.fillRect(r0x - g / 2 - 3, r0y + g / 2 - 4 - r * g, g * cols + 6, 4); for (const s of [0, cols]) x.fillRect(r0x - g / 2 - 3 + s * g, r0y + g / 2 - rows * g - 4, 5, rows * g + 4);
    rack.forEach((q, i) => { if (q) box(...slot(i)); }); boxes.forEach(b => box(b.x, b.y));
    const bx = cx[2] + bot.x, by = H - 24; if (bot.has) box(bx, by - 30); x.fillStyle = ink; x.beginPath(); x.roundRect(bx - 30, by - 13, 60, 22, 7); x.fill(); x.fillStyle = acc; x.fillRect(bx - 20, by - 6, 40, 4); x.fillStyle = ink; for (const s of [-17, 17]) { x.beginPath(); x.arc(bx + s, by + 11, 7, 0, 7); x.fill(); }
    const sx = W * .05; x.fillStyle = ink; x.fillRect(sx - 5, BY - w / 2 - 14, 10, w + 28); x.fillStyle = acc; x.globalAlpha = .35 + flash * .65; x.fillRect(sx - 2, BY - w / 2 - 6, 4, w + 12); x.globalAlpha = 1;
  };
  const loop = t => { if (!on) return; step(Math.min(.05, (t - last) / 1000 || 0)); last = t; draw(); requestAnimationFrame(loop); };
  size(); for (let i = 0; i < 900; i++) step(1 / 60); draw(); // opens with the line already running
  let w0 = W; addEventListener('resize', () => { if (cv.clientWidth === w0) return; size(); w0 = W; boxes = []; draw(); });
  if (!still) new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } on = v; }).observe(cv);
}

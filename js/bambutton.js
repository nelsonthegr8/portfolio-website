// The Bambutton in 3D: taken apart by scrolling, with a button that works.
try {
THREE.ColorManagement.legacyMode = false;
const nav = $('nav'), rig = $('#rig'), cv = $('#pin canvas'), caps = $$('.cap');
const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputEncoding = THREE.sRGBEncoding;
const M = {"shell":2828326,"plate":"#1d1a18","text":"#f0ab2e","board":15721414,"chip":2303531,"cap":16053490,"light":16754688}, s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 2000), g = bambuttonParts(THREE), all = new THREE.Group(), turn = new THREE.Group(); s.add(all); all.add(turn);
turn.rotation.z = Math.PI / 2; // the CAD stands on its short side, the real one is used lying on its long side
s.add(new THREE.HemisphereLight(0xffffff, 0x8a5a44, .75));
const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-80, 140, 160); s.add(key);
const rim = new THREE.DirectionalLight(0xffe0c8, .6); rim.position.set(160, -40, 60); s.add(rim);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .05, ...o });
const dark = mat(M.shell), parts = {};
const add = (n, m, z, ez) => { const h = new THREE.Group(); h.add(m); h.userData = { z, ez }; turn.add(h); return parts[n] = h; };
add('base', new THREE.Mesh(g.base, dark), 0, -95);
const top = new THREE.Mesh(g.top, dark); top.rotation.y = Math.PI; add('top', top, 23, 62);
const board = new THREE.Mesh(g.pcb, mat(M.board)); board.rotation.z = Math.PI / 2; add('pcb', board, 14, -8);
// ESP32 module on the back board, simplified
const esp = new THREE.Group(); esp.add(new THREE.Mesh(new THREE.BoxGeometry(28, 52, 1.6), mat(M.chip)));
const can = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 3), mat(0xd5d8dc, { metalness: .8, roughness: .3 })); can.position.set(0, 13, 2.3); esp.add(can);
const usb = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 3), can.material); usb.position.set(0, -24, 2.3); esp.add(usb);
for (const x of [-12.5, 12.5]) for (let i = 0; i < 19; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 5), mat(0xe8b84a, { metalness: .7 })); p.position.set(x, -23 + i * 2.54, -1); esp.add(p); }
add('esp', esp, 6, -52);
// Push button: metal ring, cap and light
const btn = new THREE.Group(), metal = mat(0xdfe2e5, { metalness: .75, roughness: .28 }), cyl = (a, h, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(a, a, h, 64), m); c.rotation.x = Math.PI / 2; return c; };
btn.add(cyl(14, 3, metal)); const barrel = cyl(11, 20, mat(0x3a3533)); barrel.position.z = -11; btn.add(barrel);
const glow = mat(M.cap, { emissive: M.light, emissiveIntensity: 0 }), capM = cyl(9.4, 4, glow); capM.position.z = 2.5; btn.add(capM);
add('btn', btn, 40, 104);
// Name plate, 59.8 x 9.8 mm, sitting in the slot the CAD has for it: 21.1 mm off centre, 1.5 mm deep
const paint = document.createElement('canvas'); paint.width = 1196; paint.height = 196; const x = paint.getContext('2d');
const plate = new THREE.CanvasTexture(paint); plate.encoding = THREE.sRGBEncoding; plate.anisotropy = 8;
const write = () => { x.fillStyle = M.plate; x.fillRect(0, 0, 1196, 196); x.fillStyle = M.text; x.font = '800 124px Archivo,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Creation Station', 598, 104, 1110); plate.needsUpdate = true; }; write(); document.fonts?.ready.then(write);
const name = new THREE.Group(); name.add(new THREE.Mesh(new THREE.BoxGeometry(59.8, 9.8, 1.4), mat(M.plate)));
const face = new THREE.Mesh(new THREE.PlaneGeometry(59.4, 9.4), new THREE.MeshBasicMaterial({ map: plate })); face.position.z = .72; name.add(face);
name.position.set(21.1, -2, 15.2); name.rotation.z = -Math.PI / 2; parts.top.add(name);
let W, H, small; const size = () => { W = cv.clientWidth; H = cv.clientHeight; small = W < 861; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }; size(); addEventListener('resize', size);
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
// one pose per caption: [explode, turn x, turn y, zoom, how far along the exploded parts to centre: -1 back, 1 front]
const poses = [[0, .3, -.42, 1, 0], [.14, .22, .42, .98, 0], [1, .5, -.95, 1, 0], [1, .42, .98, 1, 0], [1, .62, -.8, 1, 0], [0, .26, .3, 1, 0]];
const capOff = new THREE.Color(M.cap), capOn = new THREE.Color(M.light); let shine = 0;
let lit = 0, press = 0, mx = 0, my = 0, cur = 0, run = true;
const ray = new THREE.Raycaster();
const hit = e => { const b = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); return ray.intersectObject(btn, true).length; };
cv.addEventListener('click', e => { if (hit(e)) { press = 1; lit = lit ? 0 : 1; rig.classList.toggle('lit', !!lit); $('.hint').textContent = lit ? 'Plate needs clearing. Press again.' : 'Plate cleared. Next job.'; } });
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (e.target === cv) cv.style.cursor = hit(e) ? 'pointer' : ''; });
new IntersectionObserver(e => { if (run !== e[0].isIntersecting) { run = e[0].isIntersecting; if (run) loop(); } }).observe(rig);
function loop() {
  if (!run) return; requestAnimationFrame(loop);
  const goal = pinned(rig) * (poses.length - 1); cur = still ? Math.round(goal) : mix(cur, goal, .1);
  const i = Math.min(poses.length - 2, Math.floor(cur)), t = ease(clamp((cur - i - .15) / .7)), a = poses[i], b = poses[i + 1], v = k => mix(a[k], b[k], t);
  caps.forEach((c, k) => c.classList.toggle('on', k === Math.round(goal)));
  $('.hint').style.opacity = goal < .5 || goal > 4.5 ? 1 : 0;
  const off = goal > 1.5 && goal < 4.5; rig.classList.toggle('off', off); nav.classList.toggle('off', off); nav.classList.toggle('lit', !!lit && !off);
  const ex = v(0); for (const k in parts) { const d = parts[k].userData; parts[k].position.z = mix(d.z, d.ez, ex); }
  press *= .86; capM.position.z = 2.5 - press * 3; shine = mix(shine, lit, .15); glow.color.lerpColors(capOff, capOn, shine); glow.emissiveIntensity = shine * .45;
  all.rotation.set(v(1) + (still ? 0 : my * .25), v(2) + (still ? 0 : mx * .35 + Math.sin(performance.now() / 1800) * .04), 0);
  const zb = parts.base.position.z, zf = parts.btn.position.z, mid = (zb + zf) / 2 + v(4) * (zf - zb) / 2; all.position.copy(new THREE.Vector3(0, 0, -mid).applyEuler(all.rotation));
  const dist = (small ? 500 : 275) * Math.max(1, (small ? .46 : 1.67) / cam.aspect) / v(3) * (1 + ex * (small ? .75 : .62)); cam.position.set(0, 0, dist);
  cam.setViewOffset(W, H, small ? 0 : -W * .2, small ? H * .2 : 0, W, H); r.render(s, cam);
}
loop();
} catch (e) {
  document.querySelector('#rig').classList.add('flat'); // no WebGL: show the text on its own
}

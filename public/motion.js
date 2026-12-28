// Page motion. Uses $, $$ and calm from the script in index.html. Everything still reads and works without this file.
{
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const dawn = $('.dawn'), head = $('#head'), float = $('#float');

/* ---- Shop name: sign, website preview and WhatsApp text ---- */
const nameBox = $('#shopName'), sign = $('#signText');
let typed = false;
function applyName() {
  const name = nameBox.value.trim();
  sign.textContent = name || 'Your Shop';
  sign.style.fontSize = '';
  const room = sign.parentElement.clientWidth - 44;
  const wide = sign.scrollWidth;
  if (wide > room) sign.style.fontSize = Math.max(13, parseFloat(getComputedStyle(sign).fontSize) * room / wide) + 'px';
  $('#siteName').textContent = name || 'Your shop';
  const slug = name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
  $('#siteUrl').textContent = (slug || 'yourshop') + '.in';
  $('#contactName').textContent = name || 'your shop';
  $$('[data-wa-shop]').forEach(a => {
    a.href = waUrl(`Hi Aarambh Digital, I want to take my business website live.${name ? ` My shop is ${name}.` : ''}`);
  });
}
nameBox.addEventListener('input', () => { typed = !!nameBox.value.trim(); applyName(); wake(); });
nameBox.closest('form').addEventListener('submit', e => { e.preventDefault(); nameBox.blur(); });
document.fonts?.ready.then(applyName);
addEventListener('resize', applyName);

/* ---- Marigold petals ---- */
window.petals = (x = innerWidth / 2, y = innerHeight / 2, n = 90) => {
  if (calm || $('#petals')) return;
  const c = document.createElement('canvas');
  c.id = 'petals'; c.width = innerWidth; c.height = innerHeight;
  document.body.append(c);
  const g = c.getContext('2d'), colors = ['#FFB22E', '#F58A1F', '#FFD564', '#EE6A4A'];
  const bits = Array.from({ length: n }, (_, i) => {
    const a = Math.random() * 6.28, v = 4 + Math.random() * 11;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 5 + Math.random() * 8, t: a, s: (Math.random() - .5) * .3, c: colors[i % 4] };
  });
  const start = performance.now();
  requestAnimationFrame(function draw(now) {
    const age = (now - start) / 2600;
    if (age >= 1) return c.remove();
    g.clearRect(0, 0, c.width, c.height);
    g.globalAlpha = Math.min(1, (1 - age) * 2.5);
    for (const b of bits) {
      b.vx *= .97; b.vy = b.vy * .97 + .22; b.x += b.vx + Math.sin(b.t); b.y += b.vy; b.t += b.s;
      g.fillStyle = b.c; g.beginPath();
      g.ellipse(b.x, b.y, b.r, b.r * (.25 + .4 * Math.abs(Math.sin(b.t))), b.t, 0, 6.28); g.fill();
    }
    requestAnimationFrame(draw);
  });
};

/* ---- One scroll loop for everything tied to scroll. It sleeps when nothing moves. ---- */
const say = $('.say'), words = [], shots = $('.shots'), phone = $('.shot-phone'), bar = $('#progress');
let p = 0, o = 0, running = false, forced = false, party = false, lastY = scrollY, belt;

if (!calm) {
  // stars
  $('.stars').innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 62}%;animation-delay:-${(Math.random() * 6).toFixed(1)}s;scale:${(.4 + Math.random() * .8).toFixed(2)}"></i>`).join('');
  // statement, word by word
  const para = $('.say p');
  const wrapWords = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 1) return wrapWords(n);
    const parts = n.textContent.split(/(\s+)/).filter(Boolean).map(t => {
      if (!t.trim()) return document.createTextNode(' ');
      const s = document.createElement('span'); s.textContent = t; words.push(s); return s;
    });
    n.replaceWith(...parts);
  });
  wrapWords(para);
  say.classList.add('lit-by-scroll');
  // ticker: a second copy makes the loop seamless
  const list = $('.ticker ul');
  [...list.children].forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); list.append(c); });
  [...list.children].forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); list.append(c); });
  belt = list.animate([{ transform: 'none' }, { transform: 'translateX(-50%)' }], { duration: 36000, iterations: Infinity });
}

function frame() {
  const y = scrollY, vh = innerHeight, speed = Math.abs(y - lastY);
  lastY = y;
  const room = dawn.offsetHeight - vh;
  const pinned = room > vh * .5;
  const scrolled = pinned ? clamp(y / (room * .8)) : 1;
  const goalP = forced || typed ? Math.max(scrolled, .8) : scrolled;
  const goalO = forced || typed ? 1 : Math.max(.07, clamp((scrolled - .08) / .72));
  p += (goalP - p) * .12; o += (goalO - o) * .12;
  if (Math.abs(goalP - p) < .001) p = goalP;
  if (Math.abs(goalO - o) < .001) o = goalO;
  dawn.style.setProperty('--p', p.toFixed(4));
  dawn.style.setProperty('--o', o.toFixed(4));
  dawn.classList.toggle('live', o > .93);
  if (o > .97 && !party) {
    party = true;
    const r = $('.front').getBoundingClientRect();
    if (r.bottom > 0) petals(r.left + r.width / 2, r.top + 60, 70);
  }
  bar.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh))})`;

  const s = say.getBoundingClientRect();
  if (s.top < vh && s.bottom > 0) {
    const n = clamp((vh * .82 - s.top) / (s.height * .85)) * words.length;
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  const q = shots.getBoundingClientRect();
  if (q.top < vh && q.bottom > 0) phone.style.setProperty('--dy', ((q.top + q.height / 2 - vh / 2) * -.09).toFixed(1) + 'px');
  if (belt) belt.playbackRate += (1 + Math.min(speed / 6, 7) - belt.playbackRate) * .15;

  if (p !== goalP || o !== goalO || speed || (belt && belt.playbackRate > 1.02)) requestAnimationFrame(frame);
  else running = false;
}
function wake() { if (!running && !calm) { running = true; requestAnimationFrame(frame); } }

function chrome() {            // header background and floating button
  head.classList.toggle('solid', scrollY > 40);
  const c = $('#contact').getBoundingClientRect();     // stay clear of the hero and the form
  float.classList.toggle('away', scrollY < dawn.offsetHeight - innerHeight * .5 || (c.top < innerHeight * .6 && c.bottom > innerHeight * .4));
}
addEventListener('scroll', () => { chrome(); wake(); }, { passive: true });
addEventListener('resize', wake);
$('.shutter').addEventListener('click', () => { forced = true; wake(); });
chrome(); wake();
if (calm) dawn.classList.add('live');

/* ---- Before / after wipe ---- */
const box = $('#compare'), range = $('#wipe');
let sweep;
const setX = v => { range.value = v; box.style.setProperty('--x', v + '%'); };
range.addEventListener('input', () => { cancelAnimationFrame(sweep); setX(+range.value); });
const drag = e => { const r = box.getBoundingClientRect(); setX(clamp((e.clientX - r.left) / r.width * 100, 0, 100)); };
box.addEventListener('pointerdown', e => { cancelAnimationFrame(sweep); box.setPointerCapture(e.pointerId); drag(e); });
box.addEventListener('pointermove', e => { if (box.hasPointerCapture(e.pointerId)) drag(e); });

if (!calm && 'IntersectionObserver' in window) {
  const once = (el, fn, threshold) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold }); io.observe(el); };
  // one sweep to show that it moves, then the visitor is in control
  once(box, () => {
    const t0 = performance.now();
    sweep = requestAnimationFrame(function go(t) {
      const k = clamp((t - t0) / 2200);
      setX(50 + Math.sin(k * Math.PI * 2) * 38 * (1 - k * .4));
      if (k < 1) sweep = requestAnimationFrame(go);
    });
  }, .5);
  const contact = $('.contact');
  once(contact, () => contact.classList.add('seen'), .15);
  $$('.vis').forEach(v => once(v, () => v.classList.add('seen'), .3));

  /* ---- Pointer effects, mouse only ---- */
  if (matchMedia('(hover: hover)').matches) {
    const screen = $('.shot-desktop');
    shots.addEventListener('pointermove', e => {
      const r = shots.getBoundingClientRect();
      screen.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg');
      screen.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 8 + 'deg');
    });
    shots.addEventListener('pointerleave', () => { screen.style.setProperty('--ry', '0deg'); screen.style.setProperty('--rx', '0deg'); });
    $$('.lift').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
  }
} else {
  $('.contact').classList.add('seen');
  $$('.vis').forEach(v => v.classList.add('seen'));
}
}

/* BlokBilim – küçük oyun motoru: dokular, çizim yardımcıları, ses, giriş, döngü, arayüz */
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  G.W = 960;
  G.H = 540;
  G.LEVELS = [];
  G.keys = {};
  G.time = 0;
  G.parts = [];
  G.timers = [];
  G.muted = false;

  /* ---------- Rastgele sayı (tohumlu) ---------- */
  G.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };
  const pick = (a, r) => a[Math.floor(r() * a.length)];

  /* ---------- Blok dokuları (16x16 piksel, kodla üretilir) ---------- */
  const DIRT = ['#8b5a2b', '#7a4e25', '#96643a', '#6e4521'];
  const TEX = {
    grass(x, y, r) {
      if (y < 3 || (y === 3 && r() < 0.5)) return pick(['#5fa83a', '#6dbb45', '#4f9230', '#5a9e36'], r);
      return pick(DIRT, r);
    },
    dirt: (x, y, r) => pick(DIRT, r),
    stone: (x, y, r) => pick(['#8a8a8a', '#7d7d7d', '#999999', '#6f6f6f', '#858585'], r),
    snow: (x, y, r) => pick(['#ffffff', '#f3f8ff', '#e6eef9', '#fafcff'], r),
    snowdirt(x, y, r) {
      if (y < 5 || (y === 5 && r() < 0.5)) return pick(['#ffffff', '#f3f8ff', '#e6eef9'], r);
      return pick(DIRT, r);
    },
    ice(x, y, r) {
      if ((x + y) % 7 === 0 && r() < 0.7) return '#e8fbff';
      return pick(['#9fd8ef', '#a9def2', '#93cfe8'], r);
    },
    planks(x, y, r) {
      if (y % 4 === 3) return '#6b4423';
      const seam = [3, 11, 7, 14][Math.floor(y / 4)];
      if (x === seam) return '#6b4423';
      return pick(['#b07f45', '#a8773f', '#bb8a50'], r);
    },
    bricks(x, y, r) {
      if (y % 4 === 3) return '#5c5c5c';
      const off = (Math.floor(y / 4) % 2) * 4;
      if ((x + off) % 8 === 7) return '#5c5c5c';
      return pick(['#9a9a9a', '#8f8f8f', '#a5a5a5'], r);
    },
    sand: (x, y, r) => pick(['#e3d39a', '#d9c88a', '#eadca8'], r),
    log(x, y, r) {
      if (x === 0 || x === 15) return '#4a3018';
      return x % 4 === 1 ? '#5e3d1f' : pick(['#7a5230', '#6e4a2a'], r);
    },
    leaves: (x, y, r) => (r() < 0.12 ? '#2d5e1e' : pick(['#3f8a2a', '#4a9a33', '#367a24'], r)),
    crate(x, y, r) {
      if (x === 0 || y === 0 || x === 15 || y === 15) return '#5a3a1a';
      if (x === y || x === 15 - y) return '#7a5028';
      return pick(['#b98a4e', '#ad7f45'], r);
    },
    chest(x, y, r) {
      if (x === 0 || y === 0 || x === 15 || y === 15 || y === 6) return '#3d2610';
      if ((x === 7 || x === 8) && y >= 5 && y <= 8) return '#f5d142';
      return pick(['#8f5b25', '#9a6430', '#86541f'], r);
    },
    gold(x, y, r) {
      if (x === 0 || y === 0 || x === 15 || y === 15) return '#b8860b';
      return pick(['#ffd84a', '#f5c518', '#ffe27a'], r);
    },
    rock: (x, y, r) => pick(['#5f5f66', '#55555c', '#6a6a72', '#4d4d54'], r),
  };
  G.tex = {};
  let seed = 7;
  for (const name in TEX) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const cx = c.getContext('2d');
    const r = G.rng((seed += 101));
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        cx.fillStyle = TEX[name](x, y, r);
        cx.fillRect(x, y, 1, 1);
      }
    G.tex[name] = c;
  }

  /* ---------- Çizim yardımcıları ---------- */
  G.tile = (c, name, x, y, s = 32, h) => c.drawImage(G.tex[name], Math.round(x), Math.round(y), s, h || s);
  G.fmt = (n, d = 2) => Number(n).toFixed(d).replace('.', ',');

  G.text = function (c, s, x, y, o = {}) {
    c.font = `${o.bold === false ? '' : 'bold '}${o.size || 16}px "Trebuchet MS", Verdana, sans-serif`;
    c.textAlign = o.align || 'left';
    c.textBaseline = o.base || 'alphabetic';
    if (o.shadow !== false) {
      c.fillStyle = 'rgba(0,0,0,0.6)';
      c.fillText(s, x + 2, y + 2);
    }
    c.fillStyle = o.color || '#fff';
    c.fillText(s, x, y);
  };

  G.panel = function (c, x, y, w, h, a = 0.72) {
    c.fillStyle = `rgba(18,18,26,${a})`;
    c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.28)';
    c.lineWidth = 2;
    c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  };

  G.bar = function (c, x, y, w, h, frac, color, bg = 'rgba(0,0,0,0.45)') {
    c.fillStyle = bg;
    c.fillRect(x, y, w, h);
    c.fillStyle = color;
    c.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
    c.strokeStyle = 'rgba(255,255,255,0.6)';
    c.lineWidth = 2;
    c.strokeRect(x, y, w, h);
  };

  G.sky = function (c, top, bottom) {
    const g = c.createLinearGradient(0, 0, 0, G.H);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    c.fillStyle = g;
    c.fillRect(0, 0, G.W, G.H);
  };

  G.clouds = function (c, y0 = 40, n = 4, speed = 8) {
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < n; i++) {
      const x = ((i * 260 + G.time * speed * (1 + i * 0.2)) % (G.W + 220)) - 150;
      const y = y0 + (i % 3) * 28;
      c.fillRect(x, y, 90, 18);
      c.fillRect(x + 18, y - 12, 50, 14);
      c.fillRect(x + 12, y + 18, 64, 8);
    }
  };

  G.mountains = function (c, baseY, color, seed, step = 40, amp = 130) {
    const r = G.rng(seed);
    c.fillStyle = color;
    let h = amp * 0.5;
    for (let x = 0; x < G.W; x += step) {
      h = Math.max(20, Math.min(amp, h + (r() - 0.5) * amp * 0.6));
      c.fillRect(x, baseY - h, step, G.H);
    }
  };

  /* Bloklu kahraman (önden görünüm). (x,y) = ayakların ortası */
  G.drawHero = function (c, x, y, o = {}) {
    const u = o.u || 3;
    const shirt = o.color || '#3aa0ff';
    const skin = '#e8b98a';
    const pants = '#3d3f52';
    const sw = Math.sin(o.phase || 0);
    const R = (px, py, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x + px * u), Math.round(y + py * u), Math.ceil(w * u), Math.ceil(h * u));
    };
    const liftL = Math.max(0, sw) * 2;
    const liftR = Math.max(0, -sw) * 2;
    const shoeW = o.shoeW || 4;
    const shoeCol = o.shoeCol || '#2a2a2a';
    // bacaklar
    R(-4, -12, 4, 10 - liftL, pants);
    R(0, -12, 4, 10 - liftR, pants);
    R(-2 - shoeW / 2, -2 - liftL, shoeW, 2, shoeCol);
    R(2 - shoeW / 2, -2 - liftR, shoeW, 2, shoeCol);
    // gövde
    R(-4, -24, 8, 12, shirt);
    R(-4, -13, 8, 1, '#2b2b2b');
    // kollar
    const aL = sw, aR = -sw;
    R(-7, -24 + aL, 3, 8, shirt);
    R(-7, -16 + aL, 3, 3, skin);
    R(4, -24 + aR, 3, 8, shirt);
    R(4, -16 + aR, 3, 3, skin);
    if (o.diver) R(4.5, -23, 2, 9, '#8d99a6');
    // kafa
    R(-4, -32, 8, 8, skin);
    R(-3, -28, 2, 1, '#1b1b1b');
    R(1, -28, 2, 1, '#1b1b1b');
    R(-1, -26, 2, 1, '#a0522d');
    if (o.diver) {
      c.strokeStyle = 'rgba(220,250,255,0.9)';
      c.fillStyle = 'rgba(200,240,255,0.25)';
      c.lineWidth = Math.max(2, u * 0.8);
      c.beginPath();
      c.arc(x, y - 28 * u, 6.5 * u, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else {
      R(-4, -33, 8, 3, '#f2a900');
      R(-5, -30, 10, 1, '#d48f00');
    }
    // sırtta sandıklar
    const load = o.load || 0;
    for (let i = 0; i < load; i++) G.tile(c, 'crate', x - 4 * u, y - 34 * u - (i + 1) * 7 * u, 8 * u, 7 * u);
  };

  /* ---------- Parçacıklar ---------- */
  G.burst = function (x, y, n, colors, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = o.angle !== undefined ? o.angle + (Math.random() - 0.5) * (o.spread || 1) : Math.random() * Math.PI * 2;
      const sp = (o.speed || 120) * (0.4 + Math.random() * 0.8);
      const life = (o.life || 0.8) * (0.6 + Math.random() * 0.6);
      G.parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life, max: life,
        c: colors[i % colors.length],
        s: o.size || 4,
        g: o.g === undefined ? 300 : o.g,
      });
    }
  };
  function updateParts(dt) {
    for (const p of G.parts) {
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    G.parts = G.parts.filter((p) => p.life > 0);
    if (G.parts.length > 900) G.parts.splice(0, G.parts.length - 900);
  }
  function drawParts(c) {
    for (const p of G.parts) {
      c.globalAlpha = Math.max(0, p.life / p.max);
      c.fillStyle = p.c;
      c.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    c.globalAlpha = 1;
  }

  /* ---------- Ses (WebAudio, dosya gerekmez) ---------- */
  let actx = null;
  G.beep = function (f = 440, d = 0.1, type = 'square', v = 0.05, slide = 0) {
    if (G.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime;
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, f + slide), t + d);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + d + 0.02);
    } catch (e) { /* ses yoksa sessiz devam */ }
  };
  G.sfx = {
    click: () => G.beep(660, 0.05, 'square', 0.03),
    step: () => G.beep(160 + Math.random() * 40, 0.04, 'triangle', 0.04),
    ok: () => { G.beep(523, 0.1); setTimeout(() => G.beep(659, 0.1), 90); setTimeout(() => G.beep(784, 0.18), 180); },
    fail: () => G.beep(220, 0.35, 'sawtooth', 0.05, -140),
    coin: () => { G.beep(988, 0.07); setTimeout(() => G.beep(1319, 0.14), 70); },
    pop: () => { G.beep(140, 0.25, 'square', 0.09, -90); G.beep(900, 0.06, 'sawtooth', 0.05); },
    hit: () => G.beep(110, 0.12, 'square', 0.07, -40),
    crack: () => G.beep(600, 0.08, 'sawtooth', 0.04, 400),
  };

  /* ---------- Giriş (klavye + dokunmatik tuşlar) ---------- */
  G.down = (...codes) => codes.some((k) => G.keys[k]);
  const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    G.keys[e.code] = true;
    if (G.level && GAME_KEYS.includes(e.code)) {
      e.preventDefault();
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
    }
    if (G.level && G.level.onKey) G.level.onKey(e.code);
  });
  window.addEventListener('keyup', (e) => { G.keys[e.code] = false; });
  window.addEventListener('blur', () => { G.keys = {}; });

  /* ---------- Döngü ---------- */
  G.init = function (canvas) {
    G.canvas = canvas;
    G.ctx = canvas.getContext('2d');
    G.ctx.imageSmoothingEnabled = false;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * (G.W / r.width), (e.clientY - r.top) * (G.H / r.height)];
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (!G.level || !G.level.onPointer) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* yok say */ }
      G.level.onPointer(...pos(e));
    });
    canvas.addEventListener('pointermove', (e) => {
      if (G.level && G.level.onPointerMove) G.level.onPointerMove(...pos(e));
    });
    const up = () => { if (G.level && G.level.onPointerUp) G.level.onPointerUp(); };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    let last = performance.now();
    const frame = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (G.level) {
        G.time += dt;
        try {
          G.level.update && G.level.update(dt);
          updateParts(dt);
          const c = G.ctx;
          c.save();
          c.imageSmoothingEnabled = false;
          G.level.draw(c);
          drawParts(c);
          c.restore();
        } catch (err) {
          console.error(err);
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  G.run = function (level) {
    // Not: zamanlayıcılar burada silinmez; bölüm create() içinde G.later kurmuş olabilir.
    if (G.level && G.level !== level && G.level.destroy) G.level.destroy();
    G.parts = [];
    G.keys = {};
    G.level = level;
  };
  G.stop = function () {
    G.timers.forEach(clearTimeout);
    G.timers = [];
    if (G.level && G.level.destroy) G.level.destroy();
    G.level = null;
    G.keys = {};
  };
  G.later = function (fn, ms) {
    G.timers.push(setTimeout(fn, ms));
  };
  G.finish = function (score) {
    if (G.onFinish) G.onFinish(Math.max(0, Math.min(1000, Math.round(score))));
  };

  /* ---------- HTML arayüz yardımcıları ---------- */
  G.el = function (tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    for (const k in props) {
      if (k === 'class') e.className = props[k];
      else if (k === 'html') e.innerHTML = props[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    }
    kids.flat().forEach((ch) => {
      if (ch == null) return;
      e.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
    });
    return e;
  };
  G.ui = {
    root: null,
    clear() { this.root.innerHTML = ''; },
    group(title) {
      const g = G.el('div', { class: 'cgroup' }, title ? G.el('div', { class: 'ctitle' }, title) : null);
      const body = G.el('div', { class: 'cbody' });
      g.appendChild(body);
      this.root.appendChild(g);
      return body;
    },
    btn(parent, label, fn, cls = '') {
      const b = G.el('button', { class: 'mcbtn ' + cls, type: 'button' });
      b.innerHTML = label;
      b.addEventListener('click', (e) => { G.sfx.click(); fn && fn(e); });
      parent.appendChild(b);
      return b;
    },
    hold(parent, label, code, cls = '') {
      const b = G.el('button', { class: 'mcbtn hold ' + cls, type: 'button' });
      b.innerHTML = label;
      const on = (e) => {
        e.preventDefault();
        G.keys[code] = true;
        b.classList.add('down');
        try { b.setPointerCapture(e.pointerId); } catch (_) { /* yok say */ }
      };
      const off = () => { G.keys[code] = false; b.classList.remove('down'); };
      b.addEventListener('pointerdown', on);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('lostpointercapture', off);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      parent.appendChild(b);
      return b;
    },
    span(parent, text, cls = 'cval') {
      const s = G.el('span', { class: cls }, text);
      parent.appendChild(s);
      return s;
    },
  };
  G.say = function (html) {
    const el = document.getElementById('guide-text');
    if (!el) return;
    el.innerHTML = html;
    const box = document.getElementById('guide');
    box.classList.remove('pulse');
    void box.offsetWidth;
    box.classList.add('pulse');
  };
  G.hudInfo = function (html) {
    const el = document.getElementById('hud-info');
    if (el) el.innerHTML = html;
  };
})();

/* BlokBilim – ekranlar, oyuncu kaydı, puanlar, keşif defteri, liderlik */
(function () {
  'use strict';
  const $ = (q) => document.querySelector(q);
  const KEY = 'blokbilim_v1';
  const API = '/api/scores';
  const COLORS = ['#e74c3c', '#3aa0ff', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c', '#ff6fb5', '#34495e'];
  const UNITS = [
    { id: 'mevsim', name: 'Mevsimler ve İklim', world: '🌍 İklim Gezegeni' },
    { id: 'dna', name: 'DNA ve Genetik Kod', world: '🧬 Gen Vadisi' },
    { id: 'basinc', name: 'Basınç', world: '🏝️ Basınç Adası' },
    { id: 'madde', name: 'Madde ve Endüstri', world: '⚗️ Kimya Kasabası' },
    { id: 'makine', name: 'Basit Makineler' },
    { id: 'enerji', name: 'Enerji Dönüşümleri' },
    { id: 'elektrik', name: 'Elektrik Yükleri' },
  ];
  const unitOf = (L) => L.unit || 'basinc';
  const levelsOf = (id) => G.LEVELS.filter((L) => unitOf(L) === id);
  UNITS.forEach((u) => { u.on = levelsOf(u.id).length > 0; });

  let DB;
  try { DB = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { DB = {}; }
  DB.players = DB.players || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* dolu olabilir */ } };

  let P = null;
  let current = null;
  let chosen = COLORS[1];
  G.muted = !!DB.muted;

  const total = (p = P) => Object.values(p.scores).reduce((a, b) => a + b, 0);
  const stars = (sc) => (sc >= 900 ? 3 : sc >= 600 ? 2 : sc > 0 ? 1 : 0);
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  const unlocked = (list, i) => i === 0 || (P.scores[list[i - 1].id] || 0) > 0;

  function show(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }

  function drawAvatar(cv, col, u) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.imageSmoothingEnabled = false;
    G.drawHero(c, cv.width / 2, cv.height - 4, { u, color: col });
  }

  /* ---------- Giriş ---------- */
  const colorsEl = $('#colors');
  COLORS.forEach((col) => {
    const b = G.el('button', { class: 'cdot', type: 'button', style: `background:${col}`, 'aria-label': 'renk' });
    b.addEventListener('click', () => { chosen = col; paintColors(); });
    colorsEl.appendChild(b);
  });
  function paintColors() {
    [...colorsEl.children].forEach((b, i) => b.classList.toggle('sel', COLORS[i] === chosen));
    drawAvatar($('#preview'), chosen, 3.4);
  }
  function renderKnown() {
    const list = Object.values(DB.players).sort((a, b) => (b.last || 0) - (a.last || 0)).slice(0, 8);
    const k = $('#known');
    k.innerHTML = '';
    if (!list.length) return;
    k.appendChild(G.el('div', { class: 'lbl' }, 'Bu cihazda oynayanlar:'));
    list.forEach((p) => {
      const b = G.el('button', { class: 'chip', type: 'button' }, `${p.nick} · ${total(p)}`);
      b.addEventListener('click', () => { $('#nick').value = p.nick; chosen = p.color; paintColors(); });
      k.appendChild(b);
    });
  }
  $('#nick').value = DB.last || '';
  if (DB.last && DB.players[DB.last.toLocaleLowerCase('tr')]) chosen = DB.players[DB.last.toLocaleLowerCase('tr')].color;
  paintColors();
  renderKnown();

  function enter() {
    const raw = $('#nick').value.trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}\p{N} _.\-]{2,16}$/u.test(raw)) {
      $('#login-err').textContent = 'Rumuz 2–16 karakter olmalı (harf, rakam, boşluk, _ . -).';
      G.sfx.fail();
      return;
    }
    $('#login-err').textContent = '';
    const k = raw.toLocaleLowerCase('tr');
    P = DB.players[k] || (DB.players[k] = { nick: raw, scores: {}, cards: [], created: Date.now() });
    P.color = chosen;
    P.last = Date.now();
    DB.last = raw;
    save();
    G.player = P;
    G.sfx.ok();
    renderMap();
    show('scr-map');
  }
  $('#btn-enter').addEventListener('click', enter);
  $('#nick').addEventListener('keydown', (e) => { if (e.key === 'Enter') enter(); });

  /* ---------- Harita ---------- */
  function renderMap() {
    $('#pl-name').textContent = P.nick;
    $('#pl-total').textContent = total();
    drawAvatar($('#avatar'), P.color, 1.6);
    $('#btn-sound').textContent = G.muted ? '🔇' : '🔊';
    const u = $('#units');
    u.innerHTML = '';
    if (!UNITS.some((x) => x.on && x.id === DB.unit)) DB.unit = 'mevsim';
    UNITS.forEach((un, i) => {
      const list = levelsOf(un.id);
      const done = list.filter((L) => P.scores[L.id]).length;
      const el = G.el('div', { class: 'unit' + (un.on ? ' avail' : '') + (un.id === DB.unit ? ' on' : '') }, `${i + 1}. ${un.name}`,
        G.el('small', {}, un.on ? `${done}/${list.length} bölüm` : '🔒 Yakında'));
      if (un.on) el.addEventListener('click', () => { G.sfx.click(); DB.unit = un.id; save(); renderMap(); });
      u.appendChild(el);
    });
    const unit = UNITS.find((x) => x.id === DB.unit);
    $('.world-title').textContent = unit.world;
    const list = levelsOf(unit.id);
    const lv = $('#levels');
    lv.innerHTML = '';
    list.forEach((L, i) => {
      const best = P.scores[L.id] || 0;
      const open = unlocked(list, i);
      const icon = G.el('div', { class: 'licon' });
      icon.style.backgroundImage = `url(${G.tex[L.tile].toDataURL()})`;
      icon.textContent = open ? L.emoji : '🔒';
      const card = G.el('button', { class: 'level' + (open ? '' : ' locked') + (best ? ' done' : ''), type: 'button' },
        icon,
        G.el('div', { class: 'lno' }, `${L.no}. Bölüm`),
        G.el('div', { class: 'lname' }, L.title),
        G.el('div', { class: 'ltopic' }, L.topic),
        G.el('div', { class: 'ldesc' }, open ? L.desc : 'Önceki bölümü bitir, kilit açılsın!'),
        G.el('div', { class: 'lstars' }, starStr(stars(best)), best ? G.el('small', {}, ` ${best}`) : null)
      );
      card.addEventListener('click', () => {
        if (!open) { G.sfx.fail(); return; }
        G.sfx.click();
        startLevel(L);
      });
      lv.appendChild(card);
    });
  }
  $('#btn-sound').addEventListener('click', () => {
    G.muted = !G.muted;
    DB.muted = G.muted;
    save();
    $('#btn-sound').textContent = G.muted ? '🔇' : '🔊';
  });
  $('#btn-logout').addEventListener('click', () => { P = null; renderKnown(); show('scr-login'); });
  $('#btn-cards').addEventListener('click', () => { renderCards(); show('scr-cards'); });
  $('#btn-board').addEventListener('click', () => { renderBoard(); show('scr-board'); });
  document.querySelectorAll('.back-map').forEach((b) => b.addEventListener('click', () => { renderMap(); show('scr-map'); }));

  /* ---------- Oyun ---------- */
  G.init($('#cv'));
  G.ui.root = $('#controls');
  function startLevel(L) {
    DB.unit = unitOf(L);
    current = L;
    show('scr-game');
    $('#hud-title').textContent = `${L.emoji} ${L.no}. ${L.title}`;
    G.hudInfo('');
    G.ui.clear();
    G.stop();
    G.run(L.create());
  }
  $('#btn-back').addEventListener('click', () => { G.stop(); renderMap(); show('scr-map'); });

  G.onFinish = function (score) {
    const L = current;
    G.stop();
    const prev = P.scores[L.id] || 0;
    if (score > prev) P.scores[L.id] = score;
    const newCard = !P.cards.includes(L.id);
    if (newCard) P.cards.push(L.id);
    save();
    submitScore();
    // sonuç ekranı
    $('#res-title').textContent = `${L.title} tamamlandı!`;
    $('#res-stars').textContent = starStr(stars(score));
    $('#res-score').textContent = score;
    $('#res-best').textContent = score > prev ? (prev ? `🎉 Yeni rekor! (önceki: ${prev})` : '🎉 İlk tamamlama!') : `En iyi skorun: ${prev}`;
    const rc = $('#res-card');
    rc.innerHTML = '';
    rc.appendChild(cardEl(L, newCard));
    const list = levelsOf(unitOf(L));
    const next = list[list.indexOf(L) + 1];
    $('#res-next').style.display = next ? '' : 'none';
    $('#res-next').onclick = () => next && startLevel(next);
    $('#res-again').onclick = () => startLevel(L);
    $('#res-map').onclick = () => { renderMap(); show('scr-map'); };
    show('scr-result');
  };

  /* ---------- Keşif kartları ---------- */
  function cardEl(L, isNew) {
    const el = G.el('div', { class: 'kcard' },
      G.el('div', { class: 'khead' }, `${L.emoji} ${L.card.title}`, isNew ? G.el('span', { class: 'new' }, 'YENİ!') : null),
      G.el('div', { class: 'ktopic' }, `Keşif Kartı · ${L.topic}`)
    );
    el.appendChild(G.el('div', { class: 'ktext', html: L.card.text }));
    return el;
  }
  function renderCards() {
    const box = $('#cards');
    box.innerHTML = '';
    UNITS.flatMap((un) => levelsOf(un.id)).forEach((L) => {
      if (P.cards.includes(L.id)) box.appendChild(cardEl(L, false));
      else box.appendChild(G.el('div', { class: 'kcard locked' }, G.el('div', { class: 'khead' }, '❓ ???'), G.el('div', { class: 'ktext' }, `${L.no}. bölümü (${L.title}) bitirince açılır.`)));
    });
  }

  /* ---------- Liderlik ---------- */
  async function submitScore() {
    try {
      await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nick: P.nick, score: total() }),
      });
    } catch (e) { /* çevrimdışı ya da sunucu yok: yerel tablo kullanılır */ }
  }
  async function loadBoard() {
    try {
      const r = await fetch(API, { cache: 'no-store' });
      if (r.ok && (r.headers.get('content-type') || '').includes('json')) {
        const list = await r.json();
        if (Array.isArray(list)) return { global: true, list };
      }
    } catch (e) { /* yerel tabloya düş */ }
    const list = Object.values(DB.players).map((p) => ({ nick: p.nick, score: total(p) })).sort((a, b) => b.score - a.score);
    return { global: false, list };
  }
  async function renderBoard() {
    const box = $('#board');
    box.textContent = 'Yükleniyor…';
    const { global, list } = await loadBoard();
    $('#board-src').textContent = global ? '🌍 Siteyi oynayan herkes' : '💻 Bu cihazda oynayanlar (site Netlify\'da yayınlanınca herkesin skoru burada görünür)';
    box.innerHTML = '';
    if (!list.length) { box.textContent = 'Henüz skor yok. İlk sen ol!'; return; }
    const me = P ? P.nick.toLocaleLowerCase('tr') : '';
    list.slice(0, 50).forEach((row, i) => {
      const medal = ['🥇', '🥈', '🥉'][i] || `${i + 1}.`;
      box.appendChild(G.el('div', { class: 'brow' + (String(row.nick).toLocaleLowerCase('tr') === me ? ' me' : '') },
        G.el('span', { class: 'brank' }, medal),
        G.el('span', { class: 'bnick' }, String(row.nick)),
        G.el('span', { class: 'bscore' }, String(row.score))));
    });
  }
})();

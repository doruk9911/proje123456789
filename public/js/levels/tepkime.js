/* Madde 3 – Atom Terazisi: Kimyasal tepkimeler ve kütlenin korunumu */
(function () {
  'use strict';
  const AT = { H: { c: '#f4f4f4', m: 1, d: '#14141c' }, C: { c: '#3a3a3a', m: 12, d: '#fff' }, N: { c: '#3a7bd5', m: 14, d: '#fff' }, O: { c: '#e74c3c', m: 16, d: '#fff' } };
  // molekül şekilleri: [element, dx, dy] (birim: atom boyu)
  const SHAPE = {
    H2: [['H', -0.5, 0], ['H', 0.5, 0]],
    O2: [['O', -0.5, 0], ['O', 0.5, 0]],
    N2: [['N', -0.5, 0], ['N', 0.5, 0]],
    H2O: [['O', 0, -0.4], ['H', -0.9, 0.5], ['H', 0.9, 0.5]],
    CO2: [['O', -1, 0], ['C', 0, 0], ['O', 1, 0]],
    NH3: [['N', 0, -0.5], ['H', -1, 0.5], ['H', 0, 0.6], ['H', 1, 0.5]],
    CH4: [['C', 0, 0], ['H', -1, 0], ['H', 1, 0], ['H', 0, -1], ['H', 0, 1]],
  };
  const NAME = { H2: 'H₂ hidrojen', O2: 'O₂ oksijen', N2: 'N₂ azot', H2O: 'H₂O su', CO2: 'CO₂ karbondioksit', NH3: 'NH₃ amonyak', CH4: 'CH₄ metan (doğal gaz)' };
  const SUB = (f) => f.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const mass = (f) => SHAPE[f].reduce((a, [e]) => a + AT[e].m, 0);
  const ROUNDS = [
    { title: 'Roket yakıtı: su üret', need: { H2O: 4 }, react: { H2: 2, O2: 1 }, prod: { H2O: 2 }, sup: ['H2', 'O2'],
      say: 'Uzay istasyonu için <b>4 su molekülü</b> (H₂O) lazım 🚀 Hazneye hidrojen (H₂) ve oksijen (O₂) molekülleri koy, sonra tepkimeyi başlat. <b>Hiç artık kalmasın</b>, israf yok!' },
    { title: 'Gübre fabrikası: amonyak', need: { NH3: 4 }, react: { N2: 1, H2: 3 }, prod: { NH3: 2 }, sup: ['N2', 'H2'],
      say: 'Gübre fabrikası 🌾 <b>4 amonyak</b> (NH₃) istiyor. Havadaki azot (N₂) ile hidrojeni (H₂) birleştir. Kaç tane gerekir? Atomları say!' },
    { title: 'Doğal gaz sobası', need: { CO2: 2, H2O: 4 }, react: { CH4: 1, O2: 2 }, prod: { CO2: 1, H2O: 2 }, sup: ['CH4', 'O2'],
      say: 'Soba yanıyor 🔥 Doğal gaz (CH₄) oksijenle yanınca <b>2 CO₂</b> ve <b>4 H₂O</b> oluşacak şekilde ayarla. Ne fazla gaz, ne fazla oksijen!' },
  ];
  const BOX = { x: 300, y: 110, w: 360, h: 270 };
  const AS = 20; // atom boyu

  G.LEVELS.push({
    id: 'tepkime',
    unit: 'madde',
    no: 3,
    title: 'Atom Terazisi',
    topic: 'Kimyasal Tepkimeler',
    emoji: '⚖️',
    tile: 'bricks',
    desc: 'Molekülleri hazneye koy, tepkimeyi başlat, teraziyi izle. Atomlar kaybolur mu?',
    card: {
      title: 'Kimyasal Tepkimeler ve Kütlenin Korunumu',
      text: '<b>Kimyasal tepkimede</b> maddeleri oluşturan atomlar arasındaki bağlar kopar, atomlar <b>yeniden düzenlenerek</b> yeni bağlar kurar ve yeni maddeler (ürünler) oluşur.<br>Tepkimeye giren maddelere <b>reaktif (girenler)</b>, oluşanlara <b>ürün</b> denir: 2H₂ + O₂ → 2H₂O.<br>Tepkimede <b>atomların türü ve sayısı korunur</b>, atom yok olmaz, yoktan var olmaz. Bu yüzden <b>kapalı bir kapta</b> tepkimeden önceki ve sonraki toplam kütle eşittir: <b>kütlenin korunumu</b> (Lavoisier).<br>Açık kapta yanmada kütle azalmış gibi görünür, çünkü oluşan gazlar kaçar.',
    },
    create() {
      const s = { r: 0, mols: [], tries: 0, busy: false, phase: 'react', before: null, after: null, scaleM: 0, jar: { lid: false, burn: 0, m: 250, open: false, closed: false, wax: 1, smoke: [] }, t: 0 };
      G.dbg = s; // test/hata ayıklama için
      const ui = G.ui;
      const R = () => ROUNDS[s.r];

      function mkMol(f) {
        const atoms = SHAPE[f].map(([e]) => ({ e, x: BOX.x + BOX.w / 2, y: BOX.y - 30, tx: 0, ty: 0 }));
        return { f, atoms };
      }
      function layout() {
        const cols = 4;
        s.mols.forEach((m, i) => {
          const cx = BOX.x + 50 + (i % cols) * 87, cy = BOX.y + 45 + Math.floor(i / cols) * 62;
          SHAPE[m.f].forEach(([e, dx, dy], k) => { m.atoms[k].tx = cx + dx * AS; m.atoms[k].ty = cy + dy * AS; });
        });
      }
      const count = () => { const o = {}; for (const m of s.mols) o[m.f] = (o[m.f] || 0) + 1; return o; };
      const atomCount = () => { const o = { H: 0, C: 0, N: 0, O: 0 }; for (const m of s.mols) for (const a of m.atoms) o[a.e]++; return o; };
      const totalMass = () => s.mols.reduce((a, m) => a + mass(m.f), 0);

      function add(f, d) {
        if (s.busy || s.phase !== 'react') return;
        if (s.after) { G.say('Önce hazneyi boşalt ↺'); return; }
        if (d > 0) {
          if (s.mols.length >= 16) { G.say('Hazne dolu!'); return; }
          s.mols.push(mkMol(f));
          G.sfx.pop();
        } else {
          const i = s.mols.map((m) => m.f).lastIndexOf(f);
          if (i < 0) return;
          s.mols.splice(i, 1);
          G.sfx.click();
        }
        layout();
        refresh();
      }
      function react() {
        if (s.busy || s.phase !== 'react' || s.after || !s.mols.length) return;
        const r = R();
        const cnt = count();
        const sets = Math.min(...Object.keys(r.react).map((f) => Math.floor((cnt[f] || 0) / r.react[f])));
        s.before = { atoms: atomCount(), mass: totalMass(), mols: { ...cnt } };
        s.tries++;
        if (sets <= 0) { G.sfx.fail(); G.say('Tepkime olmadı! Tepkime için <b>her iki maddeden de</b> yeterince olmalı.'); s.before = null; refresh(); return; }
        s.busy = true;
        G.sfx.crack();
        // tüketilen moleküllerin atomlarını havuza al
        const pool = { H: [], C: [], N: [], O: [] };
        const keep = [];
        const used = {};
        for (const m of s.mols) {
          const lim = (r.react[m.f] || 0) * sets;
          used[m.f] = used[m.f] || 0;
          if (used[m.f] < lim) { used[m.f]++; m.atoms.forEach((a) => pool[a.e].push(a)); } else keep.push(m);
        }
        // atomlar dağılsın (bağlar kopar)
        for (const e in pool) pool[e].forEach((a) => { a.tx = BOX.x + 30 + Math.random() * (BOX.w - 60); a.ty = BOX.y + 30 + Math.random() * (BOX.h - 60); });
        const loose = Object.values(pool).flat();
        s.loose = loose;
        G.later(() => {
          const prods = [];
          for (const f in r.prod) for (let i = 0; i < r.prod[f] * sets; i++) prods.push({ f, atoms: SHAPE[f].map(([e]) => pool[e].pop()) });
          s.loose = null;
          s.mols = prods.concat(keep);
          layout();
          G.sfx.coin();
          s.after = { atoms: atomCount(), mass: totalMass(), mols: count() };
          G.later(judge, 1200);
        }, 1100);
        refresh();
      }
      function judge() {
        s.busy = false;
        const r = R();
        const c = s.after.mols;
        const left = Object.keys(r.react).filter((f) => c[f]).map((f) => `${c[f]} ${SUB(f)}`);
        const good = Object.keys(r.need).every((f) => c[f] === r.need[f]) && !left.length;
        const prodStr = Object.keys(r.prod).map((f) => `${c[f] || 0} ${SUB(f)}`).join(' + ');
        const eq = `Önce <b>${s.before.mass} g</b>, sonra <b>${s.after.mass} g</b> ⚖️ Atom sayıları da aynı!`;
        if (good) {
          G.sfx.ok();
          G.burst(480, 250, 30, ['#ffd84a', '#fff', '#2ecc71'], { speed: 170 });
          const eqs = ['2H₂ + O₂ → 2H₂O', 'N₂ + 3H₂ → 2NH₃', 'CH₄ + 2O₂ → CO₂ + 2H₂O'][s.r];
          G.say(`Tam isabet! ✅ ${prodStr} üretildi, artık yok. ${eq} Tepkimenin denklemi: <b>${eqs}</b>`);
          G.later(() => {
            s.r++;
            s.mols = []; s.before = s.after = null; s.fails = 0;
            if (s.r >= ROUNDS.length) startJar();
            else { controls(); G.say(R().say); }
            refresh();
          }, 5500);
        } else {
          G.sfx.fail();
          const msg = [];
          msg.push(`Ürün: ${prodStr}.`);
          if (left.length) msg.push(`Artan (tepkimeye girmeyen): <b>${left.join(', ')}</b>.`);
          for (const f in r.need) {
            const have = c[f] || 0;
            if (have > r.need[f]) msg.push(`Sipariş <b>${r.need[f]} ${SUB(f)}</b> idi, sen <b>${have}</b> ürettin: <b>fazla!</b> Daha az molekül koy.`);
            else if (have < r.need[f]) msg.push(`Sipariş <b>${r.need[f]} ${SUB(f)}</b> idi, sen <b>${have}</b> ürettin: <b>eksik!</b>`);
          }
          if (!left.length) msg.push('Oran doğru, hiç artık kalmadı 👍 Sadece miktarı ayarla.');
          s.fails = (s.fails || 0) + 1;
          const need = {}; for (const f in r.need) SHAPE[f].forEach(([e]) => (need[e] = (need[e] || 0) + r.need[f]));
          const atomStr = Object.keys(need).map((e) => `${need[e]} ${e}`).join(', ');
          const ans = Object.keys(r.react).map((f) => `${r.react[f] * 2} ${SUB(f)}`).join(' + ');
          let tip = '';
          if (s.fails >= 4) tip = `<br>💡 Cevap: hazneye <b>${ans}</b> koy.`;
          else if (s.fails >= 2) tip = `<br>💡 İpucu: İstenen ürünlerde toplam <b>${atomStr}</b> atomu var. Atomlar yok olmaz, yoktan var olmaz; hazneye tam bu kadar atom koy.`;
          G.say(`${msg.join(' ')} ${eq} Hazneyi boşalt ↺ ve tekrar dene.${tip}`);
        }
        refresh();
      }
      function empty() {
        if (s.busy) return;
        s.mols = []; s.before = s.after = null;
        G.sfx.click();
        refresh();
      }
      function controls() {
        ui.clear();
        const r = R();
        for (const f of r.sup) {
          const g = ui.group(NAME[f]);
          ui.btn(g, '−', () => add(f, -1), 'sq');
          ui.btn(g, '+', () => add(f, 1), 'sq go');
        }
        const g2 = ui.group('Hazne');
        ui.btn(g2, '⚡ Tepkimeyi başlat', react, 'go big');
        ui.btn(g2, '↺ Boşalt', empty);
      }
      function refresh() {
        if (s.phase === 'react') G.hudInfo(`⚗️ Tepkime ${s.r + 1}/${ROUNDS.length}: ${R().title} · 🔁 Deneme: ${s.tries}`);
        else G.hudInfo(`🕯️ Açık kap: ${s.jar.open ? '✅' : '⬜'} · Kapalı kap: ${s.jar.closed ? '✅' : '⬜'}`);
      }

      /* ---- son deney: açık ve kapalı kapta yanma ---- */
      function startJar() {
        s.phase = 'jar';
        ui.clear();
        const g = ui.group('🫙 Kavanoz');
        s.lidBtn = ui.btn(g, '🫙 Kapağı kapat', () => {
          if (s.jar.burn > 0 && s.jar.burn < 6) return;
          s.jar.lid = !s.jar.lid;
          s.lidBtn.innerHTML = s.jar.lid ? '🫙 Kapağı aç' : '🫙 Kapağı kapat';
        });
        ui.btn(g, '🔥 Mumu yak', () => {
          if (s.jar.burn > 0 && s.jar.burn < 6) return;
          s.jar.burn = 0.01; s.jar.m = 250; s.jar.wax = 1; s.jar.smoke = [];
          s.jar.wasLid = s.jar.lid;
          G.sfx.crack();
          G.say(s.jar.lid ? 'Kapalı kavanozda mum yanıyor... Teraziyi izle ⚖️' : 'Açık kavanozda mum yanıyor... Teraziyi izle ⚖️');
        }, 'go big');
        G.say('Son deney! 🕯️ Kavanozdaki mumu terazinin üstünde yak. Önce <b>kapak açıkken</b>, sonra <b>kapak kapalıyken</b> dene. Terazi ne gösterecek?');
        refresh();
      }
      function jarEnd() {
        const j = s.jar;
        if (j.wasLid) {
          j.closed = true;
          G.say(`Kapalı kapta mum söndü (oksijen bitti) ama terazi hâlâ <b>${G.fmt(j.m, 1)} g</b>! Oluşan CO₂ ve su buharı kavanozdan çıkamadı. Kapalı kapta <b>kütle korunur</b> ⚖️`);
        } else {
          j.open = true;
          j.openM = `${G.fmt(j.m, 1)} g`;
          G.say(`Açık kapta terazi <b>${G.fmt(j.m, 1)} g</b>'a düştü! Kütle yok mu oldu? Hayır: oluşan <b>karbondioksit ve su buharı</b> havaya kaçtı 💨 ${j.closed ? '' : 'Şimdi kapağı kapatıp tekrar dene!'}`);
        }
        G.sfx.ok();
        refresh();
        if (j.open && j.closed) {
          s.phase = 'done';
          G.later(() => G.say('İki deney de tamam! 🎉 Kimyasal tepkimede atomlar <b>yeniden düzenlenir</b>; atomların sayısı ve türü, dolayısıyla <b>toplam kütle korunur</b>. Kütle azalmış görünüyorsa bir şeyler (gaz) kaçmıştır!'), 4500);
          const sc = Math.max(200, 1000 - 70 * Math.max(0, s.tries - 3));
          G.later(() => G.finish(sc), 11000);
        }
      }

      controls();
      G.say(R().say);
      refresh();

      return {
        update(dt) {
          s.t += dt;
          const k = Math.min(1, dt * 6);
          const all = s.mols.flatMap((m) => m.atoms).concat(s.loose || []);
          for (const a of all) { a.x += (a.tx - a.x) * k; a.y += (a.ty - a.y) * k; }
          const target = s.phase === 'react' ? totalMass() : s.jar.m;
          s.scaleM += (target - s.scaleM) * Math.min(1, dt * 5);
          const j = s.jar;
          if (s.phase !== 'react' && j.burn > 0 && j.burn < 6) {
            j.burn += dt;
            if (j.wasLid) { if (j.burn > 3.6) { j.burn = 6; jarEnd(); } }
            else {
              j.m -= dt * 0.55;
              j.wax -= dt * 0.04;
              if (j.burn >= 6) { j.m = Math.round(j.m * 10) / 10; jarEnd(); }
            }
            j.wax = Math.max(0.6, j.wax - (j.wasLid ? dt * 0.03 : 0));
            if (Math.random() < 0.5) j.smoke.push({ x: 480 + (Math.random() - 0.5) * 6, y: 250, vy: -40 - Math.random() * 30, l: 0 });
          }
          for (const p of j.smoke) { p.y += p.vy * dt; p.x += Math.sin(G.time * 3 + p.y) * 0.6; p.l += dt; if (j.wasLid && p.y < 150) { p.vy = Math.abs(p.vy) * 0.4; } if (j.wasLid && p.y > 330) p.vy = -Math.abs(p.vy); }
          j.smoke = j.smoke.filter((p) => p.l < 6 && p.y > -20);
        },
        draw(c) {
          for (let x = 0; x < G.W; x += 48) for (let y = 0; y < G.H; y += 48) G.tile(c, 'bricks', x, y, 48);
          c.fillStyle = 'rgba(10,12,30,0.55)'; c.fillRect(0, 0, G.W, G.H);
          // terazi
          const sx = 480, sy = 430;
          c.fillStyle = '#555'; c.fillRect(sx - 230, sy - 40, 460, 22);
          c.fillStyle = '#777'; c.fillRect(sx - 240, sy - 46, 480, 8);
          c.fillStyle = '#333'; c.fillRect(sx - 90, sy - 18, 180, 70);
          c.fillStyle = '#0f2a12'; c.fillRect(sx - 80, sy - 10, 160, 40);
          G.text(c, `${G.fmt(s.scaleM, 1)} g`, sx, sy + 20, { size: 26, align: 'center', color: '#7dff8a', shadow: false });
          G.text(c, '⚖️ terazi', sx, sy + 46, { size: 12, align: 'center', color: '#ccc', bold: false });
          if (s.phase === 'react') drawReact(c); else drawJar(c);
        },
      };

      function drawAtom(c, a) {
        const A = AT[a.e];
        c.fillStyle = A.c; c.fillRect(a.x - AS / 2, a.y - AS / 2, AS, AS);
        c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(a.x - AS / 2, a.y - AS / 2, AS, 4);
        c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 1.5; c.strokeRect(a.x - AS / 2, a.y - AS / 2, AS, AS);
        G.text(c, a.e, a.x, a.y + 5, { size: 12, align: 'center', color: A.d, shadow: false });
      }
      function drawReact(c) {
        const r = R();
        // hazne
        c.fillStyle = 'rgba(180,230,255,0.12)'; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
        c.strokeStyle = '#cfefff'; c.lineWidth = 3; c.strokeRect(BOX.x, BOX.y, BOX.w, BOX.h);
        c.fillStyle = '#888'; c.fillRect(BOX.x - 6, BOX.y - 8, BOX.w + 12, 10);
        G.text(c, s.busy ? '⚡ Bağlar kopuyor, atomlar yeniden düzenleniyor...' : 'Tepkime haznesi', BOX.x + BOX.w / 2, BOX.y - 16, { size: 14, align: 'center', color: '#ffd84a' });
        // bağ çizgileri
        for (const m of s.mols) {
          if (m.atoms.length < 2) continue;
          c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3;
          const a0 = m.atoms[0];
          for (let i = 1; i < m.atoms.length; i++) {
            const b = m.f === 'H2O' || m.f === 'NH3' || m.f === 'CH4' ? a0 : m.atoms[i - 1];
            c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(m.atoms[i].x, m.atoms[i].y); c.stroke();
          }
        }
        for (const m of s.mols) m.atoms.forEach((a) => drawAtom(c, a));
        if (s.loose) s.loose.forEach((a) => drawAtom(c, a));
        // hedef paneli
        G.panel(c, 16, 16, 266, 250, 0.85);
        G.text(c, `🎯 ${r.title}`, 28, 42, { size: 15, color: '#ffd84a' });
        G.text(c, 'İstenen ürün:', 28, 70, { size: 13, bold: false });
        let y = 96;
        for (const f in r.need) {
          const have = s.after ? s.after.mols[f] || 0 : 0;
          G.text(c, `${r.need[f]} × ${NAME[f]}${s.after && have !== r.need[f] ? `  (sen: ${have})` : ''}`, 28, y, { size: 15, color: !s.after ? '#fff' : have === r.need[f] ? '#7dff8a' : '#ff6b5a' });
          y += 24;
        }
        G.text(c, 'Artık kalmasın! ♻️', 28, y + 4, { size: 13, color: '#ff9a5a' });
        G.text(c, 'Atom kütleleri:', 28, 200, { size: 13, bold: false });
        ['H', 'C', 'N', 'O'].forEach((e, i) => {
          const x = 30 + i * 62;
          drawAtom(c, { e, x: x + 10, y: 226 });
          G.text(c, `${AT[e].m} g`, x + 24, 231, { size: 12, bold: false });
        });
        // hazne içeriği
        G.panel(c, 16, 276, 266, 104, 0.85);
        G.text(c, '📋 Haznede:', 28, 300, { size: 14, color: '#ffd84a' });
        const cnt = count();
        Object.keys(cnt).forEach((f, i) => G.text(c, `${cnt[f]} × ${SUB(f)}  (${cnt[f] * mass(f)} g)`, 28, 324 + i * 20, { size: 14, bold: false }));
        if (!s.mols.length) G.text(c, 'boş', 28, 324, { size: 14, bold: false, color: '#aaa' });
        // önce/sonra atom tablosu
        G.panel(c, 676, 16, 268, 364, 0.85);
        G.text(c, '🔢 Atom sayımı', 690, 42, { size: 15, color: '#ffd84a' });
        G.text(c, 'Önce', 800, 70, { size: 13, align: 'center' });
        G.text(c, 'Sonra', 880, 70, { size: 13, align: 'center' });
        const now = atomCount();
        ['H', 'C', 'N', 'O'].forEach((e, i) => {
          const yy = 100 + i * 40;
          drawAtom(c, { e, x: 712, y: yy - 5 });
          G.text(c, `${e} atomu`, 730, yy, { size: 13, bold: false });
          const b = s.before ? s.before.atoms[e] : now[e];
          G.text(c, `${b}`, 800, yy, { size: 18, align: 'center' });
          G.text(c, s.after ? `${s.after.atoms[e]}` : '?', 880, yy, { size: 18, align: 'center', color: s.after ? '#7dff8a' : '#888' });
        });
        G.text(c, 'Kütle', 730, 270, { size: 13, bold: false });
        G.text(c, `${s.before ? s.before.mass : totalMass()} g`, 800, 270, { size: 15, align: 'center' });
        G.text(c, s.after ? `${s.after.mass} g` : '?', 880, 270, { size: 15, align: 'center', color: s.after ? '#7dff8a' : '#888' });
        if (s.after) {
          G.text(c, '= Atomlar korundu', 810, 316, { size: 15, align: 'center', color: '#7dff8a' });
          G.text(c, '= Kütle korundu', 810, 340, { size: 15, align: 'center', color: '#7dff8a' });
        }
      }
      function drawJar(c) {
        const j = s.jar;
        const jx = 400, jy = 142, jw = 160, jh = 240;
        // mum
        const wh = 110 * j.wax;
        c.fillStyle = '#f6efe0'; c.fillRect(470, jy + jh - wh, 20, wh);
        c.fillStyle = '#333'; c.fillRect(479, jy + jh - wh - 8, 2, 8);
        const lit = j.burn > 0 && j.burn < 6;
        if (lit) {
          const fl = j.wasLid ? Math.max(0, 1 - j.burn / 3.6) : 1;
          c.fillStyle = `rgba(255,170,40,${fl})`; c.fillRect(474, jy + jh - wh - 26 * fl, 12, 20 * fl);
          c.fillStyle = `rgba(255,250,160,${fl})`; c.fillRect(477, jy + jh - wh - 18 * fl, 6, 10 * fl);
        }
        for (const p of j.smoke) { c.fillStyle = 'rgba(200,200,200,0.45)'; c.fillRect(p.x - 3, p.y - 3, 6, 6); }
        // kavanoz
        c.fillStyle = 'rgba(180,230,255,0.15)'; c.fillRect(jx, jy, jw, jh);
        c.strokeStyle = '#cfefff'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(jx, jy); c.lineTo(jx, jy + jh); c.lineTo(jx + jw, jy + jh); c.lineTo(jx + jw, jy); c.stroke();
        if (j.lid) { G.tile(c, 'planks', jx - 10, jy - 16, jw + 20, 16); }
        G.text(c, j.lid ? 'Kapak KAPALI' : 'Kapak AÇIK', 480, jy - 26, { size: 15, align: 'center', color: '#ffd84a' });
        // sonuç tablosu
        G.panel(c, 640, 120, 300, 180, 0.85);
        G.text(c, '📒 Deney defteri', 656, 148, { size: 15, color: '#ffd84a' });
        G.text(c, `Açık kap: ${j.open ? '250,0 g → ' + (j.openM || '') : '—'}`, 656, 184, { size: 14, bold: false });
        G.text(c, `Kapalı kap: ${j.closed ? '250,0 g → 250,0 g' : '—'}`, 656, 214, { size: 14, bold: false });
        G.text(c, 'Mum + oksijen →', 656, 254, { size: 13, bold: false });
        G.text(c, 'karbondioksit + su buharı', 656, 274, { size: 13, bold: false });
      }
    },
  });
})();

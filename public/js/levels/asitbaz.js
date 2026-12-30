/* Madde 4 – Asit Gölü: Asitler, bazlar, pH, indikatör, nötrleşme, asit yağmuru */
(function () {
  'use strict';
  const ITEMS = [
    { n: 'Limon suyu', ic: '🍋', ph: 2, note: 'Ekşi tat (asit)' },
    { n: 'Sirke', ic: '🍶', ph: 3, note: 'Ekşi tat (asit)' },
    { n: 'Domates suyu', ic: '🍅', ph: 4, note: 'Hafif ekşi (asit)' },
    { n: 'Süt', ic: '🥛', ph: 6.5, note: 'Neredeyse nötr' },
    { n: 'Saf su', ic: '💧', ph: 7, note: 'Nötr' },
    { n: 'Karbonat', ic: '🧂', ph: 8.5, note: 'Hafif baz' },
    { n: 'Sabun', ic: '🧼', ph: 10, note: 'Kaygan (baz)' },
    { n: 'Lavabo açıcı', ic: '🧴', ph: 13, note: 'Çok yakıcı baz! ⚠️' },
  ];
  // Kırmızı lahana suyu renkleri (pH 0..14)
  const CAB = ['#d1002f', '#e0103f', '#e8336b', '#e04f9c', '#c45bb8', '#9b5bc9', '#7d5fd0', '#6a62d6', '#3f7fe0', '#2aa0c8', '#20b38a', '#3cc25a', '#93cf3a', '#d8d82c', '#f0e020'];
  const cab = (ph) => CAB[Math.max(0, Math.min(14, Math.round(ph)))];
  const RX = (ph) => 70 + ph * 58; // pH cetveli x
  const SHELF = (i) => [40 + i * 112, 30];
  const TUBE = { x: 450, y: 170 };

  G.LEVELS.push({
    id: 'asitbaz',
    unit: 'madde',
    no: 4,
    title: 'Asit Gölü',
    topic: 'Asitler ve Bazlar',
    emoji: '🧪',
    tile: 'sand',
    desc: 'Lahana suyuyla mutfağı test et, sonra asit yağmuruyla hastalanan gölü kurtar.',
    card: {
      title: 'Asitler ve Bazlar',
      text: '<b>pH</b> 0–14 arasıdır. pH &lt; 7 <b>asit</b>, pH = 7 <b>nötr</b>, pH &gt; 7 <b>baz</b>. pH 7\'den uzaklaştıkça asitlik ya da bazlık artar.<br><b>Asitler</b>: Ekşi tatlıdır (limon, sirke), suda H⁺ iyonu verir, mavi turnusolü <b>kırmızıya</b> çevirir, metalleri aşındırır.<br><b>Bazlar</b>: Acı tatlıdır, ele kayganlık hissi verir (sabun), suda OH⁻ iyonu verir, kırmızı turnusolü <b>maviye</b> çevirir.<br><b>İndikatör</b>: Ortamın asit ya da baz olduğunu renk değiştirerek gösterir (turnusol, kırmızı lahana suyu).<br><b>Nötrleşme</b>: Asit + baz → tuz + su. Fabrika bacalarından çıkan gazlar <b>asit yağmuruna</b> yol açar; göller ve ormanlar zarar görür. Önlem: bacalara <b>filtre</b>, toprağa ve göle <b>kireç</b>. Laboratuvardaki maddeler asla tadılmaz, koklanmaz!',
    },
    create() {
      const s = { phase: 'lab', tested: [], held: null, mx: 0, my: 0, tube: null, t: 0, pH: 5.2, lime: 0, used: 0, filter: false, rain: [], drops: [], fish: [], left: 45, end: false };
      G.dbg = s; // test/hata ayıklama için
      const ui = G.ui;
      ui.clear();
      const g = ui.group('🧪 Laboratuvar');
      ui.span(g, 'Raftaki bir maddeyi sürükle, mor lahana suyunun olduğu deney tüpüne bırak.', 'cnote');
      G.say('Bu deney tüpünde <b>kırmızı lahana suyu</b> var, mor renkli 🟣 Bu bir <b>indikatör</b>: içine konan maddeye göre renk değiştirir. Mutfaktaki maddeleri tek tek test et ve renklerini gör! (Maddeleri asla tatma! 👅❌)');
      function refresh() {
        if (s.phase === 'lab') G.hudInfo(`🧪 Test edilen: ${s.tested.length}/${ITEMS.length}`);
        else G.hudInfo(`🐟 Yaşayan balık: ${s.fish.filter((f) => f.h > 0).length}/12 · 🧪 pH ${G.fmt(s.pH, 1)} · ⏱️ ${Math.ceil(s.left)} sn · 🪣 Kireç: ${Math.round(s.used)}`);
      }
      refresh();

      function test(i) {
        if (s.tube || s.tested.includes(i)) { if (s.tested.includes(i)) G.say(`${ITEMS[i].ic} ${ITEMS[i].n} zaten test edildi. Cetvelde yerini gör!`); return; }
        s.tube = { i, t: 0 };
        G.sfx.pop();
      }
      function landed(i) {
        const it = ITEMS[i];
        s.tested.push(i);
        G.sfx.coin();
        const kind = it.ph < 7 ? '<b style="color:#ff6b8a">ASİT</b>' : it.ph > 7 ? '<b style="color:#7fd3ff">BAZ</b>' : '<b>NÖTR</b>';
        const turn = it.ph < 6.5 ? 'Mavi turnusol kâğıdı <b>kırmızı</b> oldu.' : it.ph > 7.5 ? 'Kırmızı turnusol kâğıdı <b>mavi</b> oldu.' : 'Turnusol kâğıdı renk değiştirmedi.';
        let msg = `${it.ic} <b>${it.n}</b>: pH ≈ ${G.fmt(it.ph, 1)} → ${kind}. ${it.note}. ${turn}`;
        if (s.tested.length === ITEMS.length) {
          msg += '<br>Cetvel doldu! 📏 pH 7\'nin solu <b>asitler</b>, sağı <b>bazlar</b>. Şimdi kasabanın gölünde bir sorun var... 🐟';
          G.later(startLake, 6000);
        }
        G.say(msg);
        refresh();
      }

      function startLake() {
        s.phase = 'lake';
        for (let i = 0; i < 12; i++) s.fish.push({ x: 320 + Math.random() * 560, y: 360 + Math.random() * 130, v: (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 25), h: 0.7, ph: Math.random() * 6 });
        ui.clear();
        const g1 = ui.group('🏭 Fabrika');
        s.fBtn = ui.btn(g1, '🔧 Bacaya filtre tak', () => {
          if (s.filter) return;
          s.filter = true;
          s.fBtn.classList.add('sel');
          s.fBtn.innerHTML = '✅ Filtre takıldı';
          G.sfx.ok();
          G.say('Filtre takıldı! 🔧 Bacadan artık <b>kükürt ve azot oksitleri</b> çıkmıyor, yağmur temizlendi. Ama göl hâlâ asidik olabilir: pH\'ı ölç!');
        });
        const g2 = ui.group('🪣 Göle kireç (baz)');
        ui.hold(g2, '🪣 Kireç serp (basılı tut)', 'ArrowRight', 'go big');
        G.say('Kasabanın gölündeki balıklar hastalanıyor! 🐟 Fabrikanın bacasından çıkan gazlar bulutlarda suyla birleşip <b>asit yağmuru</b> yağdırıyor. Balıklar <b>pH 6,5 – 8</b> arasında sağlıklı kalır. <b>45 saniye</b> içinde gölü kurtar! (Kireç bir <b>baz</b>dır; fazlası da zararlı!)');
        refresh();
      }
      function endLake() {
        s.end = true;
        s.phase = 'done';
        const alive = s.fish.filter((f) => f.h > 0).length;
        const okPH = s.pH >= 6.5 && s.pH <= 8;
        const sc = 300 + Math.round(480 * (alive / 12)) + (s.filter ? 120 : 0) + (okPH ? 100 : 0);
        G.say(`Süre bitti! 🐟 <b>${alive}/12</b> balık yaşıyor, göl pH\'ı <b>${G.fmt(s.pH, 1)}</b>. ${s.filter ? 'Fabrika filtresi asit yağmurunu <b>kaynağında</b> durdurdu 🔧' : 'Bacaya filtre takmadın, yağmur hep asitti ☔ Sorunu kaynağında çözmek en iyisi!'} Göle serptiğin kireç (baz) gölün asidiyle <b>nötrleşti</b>: asit + baz → tuz + su.`);
        G.later(() => G.finish(Math.min(1000, sc)), 7500);
      }

      return {
        onPointer(x, y) {
          s.mx = x; s.my = y;
          if (s.phase !== 'lab') return;
          const i = ITEMS.findIndex((it, k) => { const [sx, sy] = SHELF(k); return x >= sx && x < sx + 96 && y >= sy && y < sy + 96; });
          if (i >= 0) { s.held = i; G.sfx.click(); }
        },
        onPointerMove(x, y) { s.mx = x; s.my = y; },
        onPointerUp() {
          if (s.held === null) return;
          if (Math.abs(s.mx - (TUBE.x + 30)) < 90 && s.my > TUBE.y - 60 && s.my < TUBE.y + 170) test(s.held);
          s.held = null;
        },
        update(dt) {
          s.t += dt;
          if (s.tube) {
            s.tube.t += dt;
            if (s.tube.t > 3.2) { const i = s.tube.i; s.tube = null; landed(i); }
          }
          if (s.phase !== 'lake') return;
          s.left -= dt;
          if (Math.ceil(s.left) !== s.lt) { s.lt = Math.ceil(s.left); refresh(); }
          // asit yağmuru
          if (!s.filter) {
            s.pH -= dt * 0.055 * (s.pH > 4 ? 1 : 0.2);
            for (let k = 0; k < 3; k++) s.rain.push({ x: 260 + Math.random() * 680, y: 80 + Math.random() * 20 });
          }
          // kireç
          if (G.down('ArrowRight')) {
            s.lime += dt * 1.6; s.used += dt * 1.6;
            for (let k = 0; k < 3; k++) s.drops.push({ x: 560 + Math.random() * 260, y: 230, vy: 120 + Math.random() * 80 });
          }
          const mix = Math.min(s.lime, dt * 0.9);
          s.lime -= mix;
          s.pH = Math.min(12, s.pH + mix * 0.34);
          for (const r of s.rain) r.y += dt * 380;
          s.rain = s.rain.filter((r) => r.y < 340);
          for (const d of s.drops) d.y += dt * d.vy;
          s.drops = s.drops.filter((d) => d.y < 335);
          // balıklar
          for (const f of s.fish) {
            if (f.h <= 0) { f.y = Math.max(312, f.y - dt * 40); continue; }
            f.x += f.v * dt;
            if (f.x < 300 || f.x > 900) f.v *= -1;
            const bad = s.pH < 6 ? 6 - s.pH : s.pH > 8.5 ? s.pH - 8.5 : 0;
            if (bad > 0) f.h -= dt * (0.025 + bad * 0.03) * (0.7 + (f.ph % 1) * 0.6);
            else if (s.pH >= 6.5 && s.pH <= 8) f.h = Math.min(1, f.h + dt * 0.05);
            if (f.h <= 0) { G.sfx.fail(); refresh(); }
          }
          if (s.left <= 0 && !s.end) { s.left = 0; endLake(); }
        },
        draw(c) {
          if (s.phase === 'lab') return drawLab(c);
          drawLake(c);
        },
      };

      function drawTube(c, x, y, col, fill = 1) {
        c.fillStyle = 'rgba(220,245,255,0.25)'; c.fillRect(x, y, 60, 140);
        c.fillStyle = col; c.fillRect(x + 4, y + 140 - 100 * fill, 52, 100 * fill - 4);
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 8, y + 50, 6, 80);
        c.strokeStyle = '#e6f6ff'; c.lineWidth = 3; c.strokeRect(x, y, 60, 140);
      }
      function drawLab(c) {
        for (let x = 0; x < G.W; x += 48) for (let y = 0; y < G.H; y += 48) G.tile(c, y < 140 ? 'planks' : 'bricks', x, y, 48);
        c.fillStyle = 'rgba(10,10,25,0.45)'; c.fillRect(0, 0, G.W, G.H);
        // raf
        ITEMS.forEach((it, i) => {
          const [x, y] = SHELF(i);
          const done = s.tested.includes(i);
          G.tile(c, 'crate', x, y, 96);
          c.fillStyle = done ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.3)'; c.fillRect(x, y, 96, 96);
          G.text(c, it.ic, x + 48, y + 52, { size: 36, align: 'center', shadow: false });
          G.text(c, it.n, x + 48, y + 86, { size: 12, align: 'center' });
          if (done) G.text(c, '✅', x + 82, y + 18, { size: 14, shadow: false });
        });
        c.fillStyle = '#5a3a1a'; c.fillRect(20, 128, 920, 10);
        // deney tüpü
        G.panel(c, TUBE.x - 140, TUBE.y - 18, 340, 186, 0.8);
        const T = s.tube;
        let col = cab(7.2), fill = 0.7;
        if (T) {
          const it = ITEMS[T.i];
          const k = Math.min(1, T.t / 1.2);
          col = k < 1 ? CAB[6] : cab(it.ph);
          fill = 0.7 + 0.1 * Math.min(1, T.t);
          if (T.t < 1.2) {
            c.globalAlpha = 1 - k;
            G.text(c, it.ic, TUBE.x + 30, TUBE.y - 20 + T.t * 120, { size: 30, align: 'center', shadow: false });
            c.globalAlpha = 1;
          }
          if (T.t > 1 && T.t < 1.6) G.burst(TUBE.x + 30, TUBE.y + 60, 2, [cab(it.ph)], { speed: 40, g: 0 });
        }
        drawTube(c, TUBE.x, TUBE.y, col, fill);
        G.text(c, 'Kırmızı lahana suyu', TUBE.x - 125, TUBE.y + 14, { size: 13, color: '#ffd84a' });
        G.text(c, '(indikatör)', TUBE.x - 125, TUBE.y + 34, { size: 12, bold: false });
        G.text(c, 'Buraya bırak ⬇', TUBE.x - 125, TUBE.y + 70, { size: 13, bold: false });
        // turnusol kâğıtları
        if (T && T.t > 1.6) {
          const it = ITEMS[T.i];
          c.fillStyle = it.ph < 6.5 ? '#e74c3c' : '#3a7bd5'; c.fillRect(TUBE.x + 90, TUBE.y + 20, 14, 70);
          c.fillStyle = it.ph > 7.5 ? '#3a7bd5' : '#e74c3c'; c.fillRect(TUBE.x + 112, TUBE.y + 20, 14, 70);
          G.text(c, 'turnusol', TUBE.x + 108, TUBE.y + 110, { size: 11, align: 'center', bold: false });
          G.text(c, `pH ≈ ${G.fmt(it.ph, 1)}`, TUBE.x + 150, TUBE.y + 140, { size: 15, align: 'center', color: '#ffd84a' });
        }
        // pH cetveli
        G.panel(c, 30, 370, 900, 160, 0.85);
        for (let p = 0; p <= 14; p++) {
          c.fillStyle = CAB[p];
          c.fillRect(RX(p) - 29, 470, 58, 22);
          G.text(c, `${p}`, RX(p), 512, { size: 13, align: 'center' });
        }
        G.text(c, 'pH', 46, 512, { size: 13, color: '#ffd84a' });
        if (s.tested.length >= 3) {
          G.text(c, '◀ ASİT', RX(3), 395, { size: 15, align: 'center', color: '#ff6b8a' });
          G.text(c, 'NÖTR', RX(7), 395, { size: 15, align: 'center' });
          G.text(c, 'BAZ ▶', RX(11), 395, { size: 15, align: 'center', color: '#7fd3ff' });
        }
        s.tested.forEach((i) => {
          const it = ITEMS[i];
          c.fillStyle = cab(it.ph); c.fillRect(RX(it.ph) - 10, 420, 20, 44);
          c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(RX(it.ph) - 10, 420, 20, 44);
          G.text(c, it.ic, RX(it.ph), 414, { size: 20, align: 'center', shadow: false });
        });
        if (s.held !== null) G.text(c, ITEMS[s.held].ic, s.mx, s.my + 14, { size: 42, align: 'center' });
      }
      function drawLake(c) {
        const dirty = !s.filter;
        G.sky(c, dirty ? '#7d8288' : '#8fd0ff', dirty ? '#b6b2a6' : '#e3f6ff');
        if (!dirty) G.clouds(c, 40, 4, 10);
        // bulutlar (asit)
        if (dirty) {
          c.fillStyle = '#5e6166';
          for (let i = 0; i < 6; i++) { const x = 240 + i * 120 + Math.sin(G.time + i) * 10; c.fillRect(x, 50, 130, 36); c.fillRect(x + 20, 34, 80, 20); }
        }
        // fabrika
        G.tile(c, 'bricks', 30, 200, 170, 120);
        c.fillStyle = '#3a3a3a'; c.fillRect(140, 90, 34, 110);
        if (s.filter) { c.fillStyle = '#2ecc71'; c.fillRect(134, 84, 46, 14); }
        G.text(c, '🏭', 90, 270, { size: 34, align: 'center', shadow: false });
        if (dirty) {
          c.fillStyle = 'rgba(90,85,70,0.55)';
          for (let i = 0; i < 6; i++) { const t = (G.time * 0.5 + i / 6) % 1; c.fillRect(150 + t * 120, 80 - t * 50, 24 + t * 30, 18 + t * 10); }
          G.text(c, 'SO₂ · NOₓ', 210, 40, { size: 13, color: '#ffd84a' });
        } else {
          c.fillStyle = 'rgba(255,255,255,0.4)';
          for (let i = 0; i < 3; i++) { const t = (G.time * 0.4 + i / 3) % 1; c.fillRect(152 + t * 40, 80 - t * 40, 12, 10); }
        }
        // zemin ve göl
        for (let x = 0; x < G.W; x += 30) G.tile(c, 'grass', x, 320, 30);
        for (let x = 0; x < G.W; x += 30) for (let y = 350; y < G.H; y += 30) G.tile(c, 'dirt', x, y, 30);
        const lakeCol = s.pH < 5.5 ? '#5b8f6a' : s.pH > 8.5 ? '#6aa0a8' : '#2f86d6';
        c.fillStyle = lakeCol; c.fillRect(280, 330, 640, 200);
        c.fillStyle = 'rgba(255,255,255,0.18)';
        for (let i = 0; i < 8; i++) c.fillRect(300 + ((i * 97 + G.time * 20) % 600), 340 + (i % 4) * 40, 40, 3);
        // yağmur ve kireç
        c.fillStyle = 'rgba(200,230,140,0.8)';
        for (const r of s.rain) c.fillRect(r.x, r.y, 2, 10);
        c.fillStyle = '#f4f4f4';
        for (const d of s.drops) c.fillRect(d.x, d.y, 4, 4);
        if (G.down('ArrowRight')) { G.tile(c, 'crate', 640, 190, 60, 40); G.text(c, 'KİREÇ', 670, 215, { size: 12, align: 'center' }); }
        // balıklar
        for (const f of s.fish) {
          const dead = f.h <= 0;
          const col = dead ? '#777' : f.h < 0.4 ? '#c9a14a' : '#ff9a3d';
          const dir = f.v > 0 ? 1 : -1;
          c.save(); c.translate(f.x, f.y); if (dead) c.scale(1, -1); c.scale(dir, 1);
          c.fillStyle = col; c.fillRect(-12, -6, 22, 12); c.fillRect(-20, -8, 8, 16);
          c.fillStyle = '#111'; c.fillRect(5, -3, 3, 3);
          c.restore();
        }
        // pH göstergesi
        G.panel(c, 16, 340, 250, 186, 0.85);
        G.text(c, '🧪 Göl pH\'ı', 30, 366, { size: 15, color: '#ffd84a' });
        G.text(c, G.fmt(s.pH, 1), 140, 420, { size: 44, align: 'center', color: cab(s.pH) });
        for (let p = 0; p <= 14; p++) { c.fillStyle = CAB[p]; c.fillRect(28 + p * 15, 440, 15, 16); }
        c.fillStyle = 'rgba(46,204,113,0.5)'; c.fillRect(28 + 6.5 * 15, 458, 1.5 * 15, 6);
        const mx = 28 + Math.max(0, Math.min(14, s.pH)) * 15;
        c.fillStyle = '#fff'; c.fillRect(mx - 2, 434, 4, 28);
        G.text(c, s.pH < 6.5 ? 'Asidik ⚠️' : s.pH > 8 ? 'Fazla bazik ⚠️' : 'Sağlıklı ✅', 140, 486, { size: 15, align: 'center', color: s.pH < 6.5 || s.pH > 8 ? '#ff9a5a' : '#7dff8a' });
        G.text(c, `Karışmayı bekleyen kireç: ${G.fmt(s.lime, 1)}`, 140, 510, { size: 12, align: 'center', bold: false });
      }
    },
  });
})();

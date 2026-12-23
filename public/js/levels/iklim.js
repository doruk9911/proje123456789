/* Mevsimler 4 – İklim Köyü: Hava durumu ≠ iklim; sera gazları ve küresel iklim değişikliği */
(function () {
  'use strict';
  const GY = 470, PW = 88, PSTEP = 93, PX0 = 20, NPLOT = 10;
  const YEARS = 30;
  const TYPES = {
    coal: { name: 'Kömür Santrali', icon: '🏭', cost: 8, energy: 6, co2: 3 },
    solar: { name: 'Güneş Paneli', icon: '🔆', cost: 12, energy: 3, co2: 0 },
    wind: { name: 'Rüzgâr Türbini', icon: '🌬️', cost: 16, energy: 4, co2: 0 },
    tree: { name: 'Orman', icon: '🌳', cost: 3, energy: 0, co2: -0.5 },
  };
  const demand = (y) => 10 + 0.6 * y;

  G.LEVELS.push({
    id: 'iklim',
    unit: 'mevsim',
    no: 4,
    title: 'İklim Köyü',
    topic: 'İklim ve Küresel İklim Değişikliği',
    emoji: '🏭',
    tile: 'bricks',
    desc: 'Köyün enerjisini 30 yıl yönet, iklimi koru.',
    card: {
      title: 'Hava Durumu ve İklim',
      text: '<b>Hava durumu</b>: kısa sürede (saatler, günler) değişen sıcaklık, yağış, rüzgâr gibi olaylar. Bunu <b>meteoroloji</b> inceler.<br><b>İklim</b>: geniş bir bölgede <b>uzun yıllar</b> (30-35 yıl) boyunca gözlenen ortalama hava koşulları. Bunu <b>klimatoloji</b> inceler.<br>Fosil yakıtlar havaya <b>sera gazı</b> (CO₂) salar ve Dünya ısınır: buzullar erir, deniz seviyesi yükselir, kuraklık artar. Güneş ve rüzgâr enerjisi ile ağaçlandırma bunu yavaşlatır.',
    },
    create() {
      const s = {
        plots: ['coal', 'coal', null, null, null, null, null, null, null, null],
        mode: 'wind', coins: 20, year: 0, yt: 0, C: 0, outages: 0, state: 'plan',
        pts: [], means: [], weather: { icon: '☀️', T: 15 }, wt: 0, flags: {}, rot: 0, lastOut: false,
      };
      const dT = () => 0.4 + 0.008 * Math.max(0, s.C);
      const supply = () => s.plots.reduce((a, p) => a + (p ? TYPES[p].energy : 0), 0);
      const co2Year = () => s.plots.reduce((a, p) => a + (p ? TYPES[p].co2 : 0), 0);

      const ui = G.ui;
      ui.clear();
      const gB = ui.group('🔨 Ne inşa edeceksin? Sonra boş arsaya tıkla');
      const modeBtns = {};
      for (const k of ['coal', 'solar', 'wind', 'tree']) {
        const t = TYPES[k];
        modeBtns[k] = ui.btn(gB, `${t.icon} ${t.name}<small>💰${t.cost} · ⚡${t.energy}${t.co2 ? ` · CO₂ ${t.co2 > 0 ? '+' : ''}${t.co2}` : ''}</small>`, () => { s.mode = k; paint(); }, 'small');
      }
      modeBtns.del = ui.btn(gB, '⛏️ Yık<small>arsayı boşalt</small>', () => { s.mode = 'del'; paint(); }, 'small');
      const gT = ui.group('⏱️ Zaman');
      const startBtn = ui.btn(gT, '▶ Başlat', () => { if (s.state === 'plan') { s.state = 'run'; startBtn.style.display = 'none'; G.say('Yıllar geçiyor… Enerji yetmezse köyde elektrik kesilir. Grafikte <b>günlük hava</b> noktalarını ve <b>yıllık ortalama</b> çizgisini izle!'); } }, 'go big');
      ui.hold(gT, '⏩ Hızlandır', 'KeyF');
      function paint() { for (const k in modeBtns) modeBtns[k].classList.toggle('sel', k === s.mode); }
      paint();
      function refresh() {
        G.hudInfo(`📅 Yıl <b>${s.year}/${YEARS}</b> · 💰 <b>${s.coins}</b> · ⚡ <b>${supply()}/${Math.ceil(demand(s.year))}</b> · 🌡️ <b>+${G.fmt(dT(), 2)}°C</b> · 🔌 Kesinti: <b>${s.outages}</b>`);
      }
      refresh();
      G.say('Köyün enerjisini <b>30 yıl</b> boyunca sen yöneteceksin! ⚡ Elektrik ihtiyacı her yıl artıyor. Hedefin: Elektrik kesintisi olmadan ve Dünya\'nın ısınmasını <b>+1,5°C</b>\'nin altında tutarak 30 yılı bitirmek. Arsaları planla, sonra <b>Başlat</b>\'a bas.');

      function endGame() {
        s.state = 'done';
        const sc = Math.max(100, Math.min(1000, 1000 - s.outages * 35 - Math.max(0, dT() - 1.5) * 500));
        const ok = dT() <= 1.5;
        G.say(`30 yıl tamam! 🌍 Isınma: <b>+${G.fmt(dT(), 2)}°C</b> ${ok ? '(hedefin altında! 🎉)' : '(hedefin üstünde 😟)'} · Kesinti: <b>${s.outages}</b> yıl. Grafiğe bak: Günlük hava hep inip çıktı, ama asıl değişim <b>uzun yılların ortalamasında</b>, yani iklimde oldu.`);
        G.later(() => G.finish(sc), 4500);
      }
      function yearTick() {
        s.year++;
        s.C += co2Year();
        const out = supply() < demand(s.year);
        if (out) s.outages++;
        s.coins += 12 + (out ? 0 : 4);
        s.means.push({ y: s.year, T: 14 + dT() + (Math.random() - 0.5) * 0.3 });
        if (out && !s.lastOut) { G.sfx.fail(); G.say(`🔌 Elektrik kesildi! Köyün ihtiyacı ${Math.ceil(demand(s.year))} birim, sen ${supply()} üretiyorsun. Yeni bir enerji kaynağı kur.`); }
        s.lastOut = out;
        const d = dT();
        if (d > 1.0 && !s.flags.a) { s.flags.a = true; G.say('⚠️ Dağdaki <b>buzul erimeye başladı</b>! Kömür yandıkça havadaki sera gazı birikiyor ve Dünya ısınıyor.'); }
        if (d > 1.5 && !s.flags.b) { s.flags.b = true; G.say('🔥 Isınma +1,5°C\'yi geçti! Sıcak hava dalgaları, kuraklık ve sel artıyor, deniz seviyesi yükseliyor. Kömürü yenilenebilir enerjiyle değiştirebilir misin?'); }
        if (s.year === 10 && !s.flags.c && d <= 1.0) { s.flags.c = true; G.say('10 yıl geçti, iklim dengede! 👏 Ama ihtiyaç artıyor; enerjiyi yetiştirmeye devam.'); }
        refresh();
        if (s.year >= YEARS) endGame();
      }

      return {
        onPointer(x, y) {
          if (s.state === 'done' || y < GY - 110 || y > GY + 10) return;
          const i = Math.floor((x - PX0) / PSTEP);
          if (i < 0 || i >= NPLOT || x - PX0 - i * PSTEP > PW) return;
          if (s.mode === 'del') {
            if (s.plots[i]) { s.plots[i] = null; G.sfx.hit(); G.burst(PX0 + i * PSTEP + PW / 2, GY - 30, 14, ['#8a8a8a', '#6e4521'], { speed: 120 }); }
          } else if (s.plots[i]) {
            G.sfx.fail();
            G.say('Bu arsa dolu. Yer açmak için önce <b>⛏️ Yık</b>\'ı seç.');
          } else {
            const t = TYPES[s.mode];
            if (s.coins < t.cost) { G.sfx.fail(); G.say(`Paran yetmiyor: ${t.name} ${t.cost} 💰. Her yıl gelir geliyor, biraz bekle.`); return; }
            s.coins -= t.cost;
            s.plots[i] = s.mode;
            G.sfx.coin();
          }
          refresh();
        },
        update(dt) {
          s.rot += dt * 6;
          s.wt += dt;
          if (s.wt > 0.35) {
            s.wt = 0;
            const base = 14 + dT();
            const T = Math.round(base + (Math.random() - 0.5) * 24);
            const icons = T > 24 ? ['☀️', '🌤️'] : T < 6 ? ['❄️', '🌨️', '☁️'] : ['⛅', '🌧️', '☀️', '☁️', '🌦️'];
            s.weather = { icon: icons[Math.floor(Math.random() * icons.length)], T };
            if (s.state === 'run') { s.pts.push({ y: s.year + s.yt, T }); if (s.pts.length > 260) s.pts.shift(); }
          }
          if (s.state !== 'run') return;
          s.yt += dt / (G.down('KeyF') ? 0.5 : 2.2);
          if (s.yt >= 1) { s.yt -= 1; yearTick(); }
          s.plots.forEach((p, i) => {
            if (p === 'coal' && Math.random() < dt * 6) {
              G.parts.push({ x: PX0 + i * PSTEP + 64, y: GY - 96, vx: 10 + Math.random() * 20, vy: -30 - Math.random() * 20, life: 2.2, max: 2.2, c: 'rgba(90,90,90,0.6)', s: 10, g: -4 });
            }
          });
        },
        draw(c) {
          const d = dT();
          const warm = Math.min(1, Math.max(0, (d - 0.4) / 1.8));
          G.sky(c, `rgb(${Math.round(110 + 90 * warm)},${Math.round(180 - 40 * warm)},${Math.round(240 - 110 * warm)})`, `rgb(255,${Math.round(240 - 50 * warm)},${Math.round(215 - 90 * warm)})`);
          // dağ ve buzul
          c.fillStyle = '#7d8a99';
          c.beginPath(); c.moveTo(250, GY); c.lineTo(470, 200); c.lineTo(700, GY); c.closePath(); c.fill();
          const cap = Math.max(0, 1 - warm * 1.1);
          if (cap > 0) {
            c.fillStyle = '#f4fbff';
            const hh = 110 * cap;
            const k = hh / (GY - 200);
            c.beginPath(); c.moveTo(470, 200); c.lineTo(470 + 230 * k, 200 + hh); c.lineTo(470 - 220 * k, 200 + hh); c.closePath(); c.fill();
          }
          // zemin
          for (let x = 0; x < G.W; x += 30) for (let y = GY, row = 0; y < G.H; y += 30, row++) G.tile(c, row === 0 ? (warm > 0.7 ? 'sand' : 'grass') : 'dirt', x, y, 30);
          const out = s.state === 'run' && supply() < demand(s.year);
          // arsalar
          s.plots.forEach((p, i) => {
            const x = PX0 + i * PSTEP;
            if (!p) {
              c.strokeStyle = 'rgba(255,255,255,0.6)';
              c.setLineDash([5, 5]);
              c.lineWidth = 2;
              c.strokeRect(x + 2, GY - 80, PW - 4, 78);
              c.setLineDash([]);
              G.text(c, '+', x + PW / 2, GY - 32, { size: 26, align: 'center', color: 'rgba(255,255,255,0.8)' });
              return;
            }
            if (p === 'coal') {
              for (let yy = GY - 60; yy < GY; yy += 20) for (let xx = x + 4; xx < x + 64; xx += 20) G.tile(c, 'bricks', xx, yy, 20);
              c.fillStyle = '#555'; c.fillRect(x + 56, GY - 96, 14, 40);
              c.fillStyle = '#c0392b'; c.fillRect(x + 56, GY - 96, 14, 6);
            } else if (p === 'solar') {
              for (let k = 0; k < 2; k++) {
                const px = x + 8 + k * 40;
                c.fillStyle = '#555'; c.fillRect(px + 14, GY - 30, 4, 30);
                c.save(); c.translate(px + 16, GY - 34); c.rotate(-0.5);
                c.fillStyle = '#1f3b6e'; c.fillRect(-18, -6, 36, 10);
                c.fillStyle = '#4a7bd0'; c.fillRect(-16, -4, 15, 6); c.fillRect(1, -4, 15, 6);
                c.restore();
              }
            } else if (p === 'wind') {
              const cx = x + PW / 2, cy = GY - 96;
              c.fillStyle = '#ecf0f1'; c.fillRect(cx - 3, cy, 6, 96);
              c.save(); c.translate(cx, cy); c.rotate(s.state === 'run' ? s.rot : 0.3);
              for (let k = 0; k < 3; k++) { c.rotate((Math.PI * 2) / 3); c.fillRect(0, -3, 36, 6); }
              c.restore();
            } else if (p === 'tree') {
              for (let k = 0; k < 3; k++) {
                const tx = x + 8 + k * 26;
                G.tile(c, 'log', tx + 6, GY - 26, 10, 26);
                G.tile(c, 'leaves', tx - 2, GY - 56 + (k % 2) * 8, 26, 30);
              }
            }
          });
          // köy evi (ışık durumu)
          G.text(c, out ? '🔌 Kesinti!' : '', 480, GY - 120, { size: 18, align: 'center', color: '#ff6b6b' });
          // durum paneli
          G.panel(c, 10, 10, 330, 150);
          G.text(c, `📅 Yıl ${s.year} / ${YEARS}     💰 ${s.coins}`, 22, 34, { size: 15, color: '#ffd84a' });
          G.text(c, `⚡ Enerji: ${supply()} / ihtiyaç ${Math.ceil(demand(s.year))}`, 22, 58, { size: 13 });
          G.bar(c, 22, 66, 306, 10, supply() / Math.max(1, demand(s.year)) / 1.5, supply() >= demand(s.year) ? '#2ecc71' : '#e74c3c');
          c.fillStyle = '#fff'; c.fillRect(22 + 306 / 1.5 - 1, 63, 3, 16);
          G.text(c, `🏭 Yıllık CO₂: ${co2Year() > 0 ? '+' : ''}${G.fmt(co2Year(), 1)} · Birikmiş: ${Math.round(s.C)}`, 22, 98, { size: 13 });
          G.text(c, `🌡️ Küresel ısınma: +${G.fmt(d, 2)}°C`, 22, 124, { size: 13, color: d > 1.5 ? '#ff8a8a' : '#fff' });
          G.bar(c, 22, 132, 306, 12, d / 3, d > 1.5 ? '#e74c3c' : d > 1 ? '#f39c12' : '#2ecc71');
          c.fillStyle = '#fff'; c.fillRect(22 + 306 * 0.5 - 1, 128, 3, 20);
          G.text(c, 'hedef sınırı 1,5°C', 22 + 153 + 6, 156, { size: 10, color: '#ddd', bold: false });
          // grafik
          const gx = 360, gy = 10, gw = 590, gh = 170;
          G.panel(c, gx, gy, gw, gh);
          G.text(c, `Bugünün havası: ${s.weather.icon} ${s.weather.T}°C`, gx + 12, gy + 22, { size: 14, color: '#ffd84a' });
          G.text(c, '• günlük hava', gx + 330, gy + 22, { size: 12, color: '#9fd8ef' });
          G.text(c, '— iklim (yıllık ortalama)', gx + 430, gy + 22, { size: 12, color: '#ff6b6b' });
          const X = (yy) => gx + 40 + (yy / YEARS) * (gw - 56);
          const Y = (T) => gy + gh - 18 - ((T + 2) / 32) * (gh - 48);
          c.fillStyle = 'rgba(255,255,255,0.25)';
          for (const T of [0, 10, 20, 30]) { c.fillRect(gx + 38, Y(T), gw - 52, 1); G.text(c, `${T}°`, gx + 10, Y(T) + 4, { size: 10, bold: false }); }
          for (const p of s.pts) { c.fillStyle = 'rgba(159,216,239,0.75)'; c.fillRect(X(p.y) - 1.5, Y(p.T) - 1.5, 3, 3); }
          c.strokeStyle = '#ff6b6b';
          c.lineWidth = 3;
          c.beginPath();
          s.means.forEach((m, k) => (k ? c.lineTo(X(m.y), Y(m.T)) : c.moveTo(X(m.y), Y(m.T))));
          c.stroke();
          G.text(c, 'yıl →', gx + gw - 40, gy + gh - 4, { size: 10, bold: false });
        },
      };
    },
  });
})();

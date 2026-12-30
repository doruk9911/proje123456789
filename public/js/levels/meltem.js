/* Mevsimler 3 – Meltem Kaptanı: Rüzgâr yüksek basınçtan alçak basınca eser; kara ve deniz meltemi */
(function () {
  'use strict';
  const LANDX = 300, LANDY = 380, SEAY = 400;
  const ZONE0 = 760, ZONE1 = 900;
  const NEED = 3;
  const landT = (t) => 18 + 10 * Math.sin((2 * Math.PI * (t - 9)) / 24); // en sıcak 15:00
  const seaT = (t) => 18 + 1.5 * Math.sin((2 * Math.PI * (t - 11)) / 24);
  const wind = (t) => 0.9 * (landT(t) - seaT(t)); // + : denizden karaya (sola)

  G.LEVELS.push({
    id: 'meltem',
    unit: 'mevsim',
    no: 3,
    title: 'Meltem Kaptanı',
    topic: 'Rüzgârın Oluşumu',
    emoji: '⛵',
    tile: 'sand',
    desc: 'Motorsuz yelkenlinle balığa çık. Rüzgârı yakalamak için doğru zamanı bul!',
    card: {
      title: 'Rüzgâr Nasıl Oluşur?',
      text: '<b>Rüzgâr</b>, yüksek basınç alanından <b>alçak basınç</b> alanına doğru olan hava hareketidir.<br>Isınan hava genleşip <b>yükselir</b>, altında alçak basınç oluşur. Soğuyan hava alçalır, yüksek basınç oluşur.<br>Kara, denizden daha çabuk ısınır ve çabuk soğur. <b>Gündüz</b> denizden karaya <b>deniz meltemi</b>, <b>gece</b> karadan denize <b>kara meltemi</b> eser. Balıkçılar bu yüzden gece açılıp gündüz döner.',
    },
    create() {
      const s = { t: 10, H: 0, x: 340, sail: false, fish: 0, delivered: 0, state: 'play', pushT: 0, hints: 0, sawLand: false, sawFish: false, flow: 0 };
      const ui = G.ui;
      ui.clear();
      const gS = ui.group('⛵ Yelken (Boşluk tuşu)');
      const sailBtn = ui.btn(gS, '', toggleSail, 'big');
      const gT = ui.group('⏱️ Zaman');
      ui.hold(gT, '⏩ Zamanı hızlandır (basılı tut)', 'KeyF', 'go');
      function paintSail() { sailBtn.innerHTML = s.sail ? '⛵ Yelkeni İndir (demir at)' : '⛵ Yelkeni Aç'; sailBtn.classList.toggle('sel', s.sail); }
      function toggleSail() { if (s.state !== 'play') return; s.sail = !s.sail; paintSail(); }
      paintSail();
      const clock = () => {
        const day = Math.floor(s.t / 24) + 1;
        const h = Math.floor(s.t % 24), m = Math.floor(((s.t % 24) - h) * 60);
        return `Gün ${day} · ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      };
      function refresh() {
        G.hudInfo(`🐟 Teslim: <b>${s.delivered}/${NEED}</b> · 🕒 <b>${clock()}</b> · ⌛ Geçen: <b>${Math.floor(s.H)} saat</b>`);
      }
      refresh();
      G.say('Balıkçı köyündesin! 🎣 Balıklar açıkta, sarı şamandıraların arasında. Teknende motor yok, sadece <b>yelken</b> var. 3 ağ dolusu balık getirmelisin. Rüzgârı izle, gerekirse <b>zamanı hızlandır</b>!');

      return {
        onKey(code) { if (code === 'Space') toggleSail(); },
        update(dt) {
          if (s.state !== 'play') return;
          const fast = G.down('KeyF');
          const dh = dt / (fast ? 0.18 : 1.2); // oyun saati
          s.t += dh;
          s.H += dh;
          const w = wind(s.t);
          s.flow += dt * w * 0.08;
          if (s.sail) s.x -= w * 16 * dh;
          s.x = Math.max(320, Math.min(930, s.x));
          // ipuçları
          if (s.sail && s.x <= 322 && w > 1) {
            s.pushT += dh;
            if (s.pushT > 2 && s.hints === 0) {
              s.hints = 1;
              G.say('Rüzgâr seni hep kıyıya itiyor! 🤔 Kara ve deniz termometrelerine bak. Zamanı hızlandır ve rüzgârın yönünün ne zaman değiştiğini gözle.');
            }
          }
          if (!s.sawLand && w < -1.5) {
            s.sawLand = true;
            G.say('🌙 Rüzgâr <b>yön değiştirdi</b>! Gece kara hızla soğudu ama deniz hâlâ ılık. Ilık denizin üstündeki hava yükseliyor (<b>A</b>lçak basınç), rüzgâr karadan denize esiyor: <b>kara meltemi</b>. Şimdi yelkeni aç!');
          }
          // balık tutma
          if (s.x >= ZONE0 && s.x <= ZONE1 && s.fish < 1) {
            s.fish = Math.min(1, s.fish + dh / 1.2);
            if (Math.random() < 0.1) G.burst(s.x + 20, SEAY + 10, 1, ['#f39c12'], { speed: 60, angle: -Math.PI / 2, spread: 1, life: 0.6 });
            if (s.fish >= 1) {
              G.sfx.coin();
              G.say(s.sawFish ? 'Ağ doldu! Şimdi limana dön.' : 'Ağ doldu! 🐟 Şimdi limana dönmelisin. Ama rüzgâr hangi yönden esecek? Kıyıya doğru rüzgâr ne zaman başlar?');
              s.sawFish = true;
            }
          }
          if (s.fish >= 1 && s.x <= 324) {
            s.fish = 0;
            s.delivered++;
            G.sfx.ok();
            G.burst(300, LANDY - 30, 24, ['#f39c12', '#ffd84a', '#fff'], { speed: 150 });
            if (s.delivered >= NEED) {
              s.state = 'done';
              const sc = Math.max(200, Math.min(1000, 1000 - Math.max(0, s.H - 80) * 10));
              G.say(`Üç ağ balık köyde! 🎉 ${Math.round(s.H)} saatte bitirdin. Gece kara meltemiyle açıl, gündüz deniz meltemiyle dön: Balıkçıların yüzyıllık sırrı!`);
              G.later(() => G.finish(sc), 2500);
            } else {
              G.say(`${s.delivered}. ağ teslim! 🐟 Deniz meltemi seni limana getirdi: Gündüz kara çabuk ısındı, üstünde alçak basınç oluştu, hava denizden karaya aktı. ${NEED - s.delivered} ağ kaldı.`);
            }
          }
          if (Math.floor(s.t * 4) !== Math.floor((s.t - dh) * 4)) refresh();
        },
        draw(c) {
          const hour = s.t % 24;
          const light = Math.max(0, Math.min(1, Math.sin((Math.PI * (hour - 5.5)) / 13) * 1.6));
          const mix = (a, b) => Math.round(a + (b - a) * light);
          G.sky(c, `rgb(${mix(10, 90)},${mix(14, 160)},${mix(40, 235)})`, `rgb(${mix(30, 200)},${mix(30, 225)},${mix(70, 250)})`);
          // güneş / ay
          const ang = (Math.PI * (hour - 6)) / 12;
          if (hour >= 5.5 && hour <= 18.5) {
            const sx = 480 - Math.cos(ang) * 400, sy = 330 - Math.sin(ang) * 260;
            c.fillStyle = '#ffd84a'; c.fillRect(sx - 24, sy - 24, 48, 48);
          } else {
            const nh = (hour + 12) % 24;
            const a2 = (Math.PI * (nh - 6)) / 12;
            const mx = 480 - Math.cos(a2) * 400, my = 330 - Math.sin(a2) * 260;
            c.fillStyle = '#e8eefc'; c.fillRect(mx - 18, my - 18, 36, 36);
            c.fillStyle = 'rgba(10,14,40,0.9)'; c.fillRect(mx - 6, my - 18, 24, 26);
            const r = G.rng(3);
            for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${(1 - light) * r()})`; c.fillRect(r() * G.W, r() * 300, 2, 2); }
          }
          // deniz
          c.fillStyle = `rgb(${mix(10, 40)},${mix(40, 120)},${mix(90, 200)})`;
          c.fillRect(LANDX, SEAY, G.W - LANDX, G.H - SEAY);
          c.fillStyle = 'rgba(255,255,255,0.3)';
          for (let x = LANDX; x < G.W; x += 34) c.fillRect(x + ((G.time * 20) % 34), SEAY, 14, 3);
          // balık bölgesi
          for (const bx of [ZONE0, ZONE1]) {
            c.fillStyle = '#f1c40f'; c.fillRect(bx - 6, SEAY - 14 + Math.sin(G.time * 2 + bx) * 3, 12, 14);
          }
          G.text(c, '🐟 balık bölgesi', (ZONE0 + ZONE1) / 2, SEAY + 40, { size: 13, align: 'center' });
          // kara
          for (let x = 0; x < LANDX; x += 30) for (let y = LANDY, row = 0; y < G.H; y += 30, row++) G.tile(c, row === 0 ? 'grass' : row === 1 ? 'sand' : 'dirt', x, y, 30);
          for (let x = LANDX - 40; x < LANDX + 30; x += 14) G.tile(c, 'planks', x, LANDY + 6, 14, 8);
          for (let i = 0; i < 2; i++) {
            const hx = 40 + i * 110;
            for (let yy = LANDY - 52; yy < LANDY; yy += 26) for (let xx = hx; xx < hx + 52; xx += 26) G.tile(c, 'planks', xx, yy, 26);
            c.fillStyle = '#7a2e1d'; c.fillRect(hx - 6, LANDY - 64, 64, 12);
            c.fillStyle = light < 0.3 ? '#ffe066' : '#333a44'; c.fillRect(hx + 18, LANDY - 38, 16, 14);
          }
          for (let i = 0; i < s.delivered; i++) G.tile(c, 'crate', 230 + i * 20, LANDY - 20, 20);
          // hava dolaşımı
          const w = wind(s.t);
          const loop = [[150, 340], [150, 150], [650, 150], [650, 360]]; // kara-yer, kara-üst, deniz-üst, deniz-yer
          const per = [];
          let total = 0;
          for (let i = 0; i < 4; i++) {
            const a = loop[i], b = loop[(i + 1) % 4];
            const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
            per.push(L);
            total += L;
          }
          const pt = (u) => {
            let d = ((u % 1) + 1) % 1 * total;
            for (let i = 0; i < 4; i++) {
              if (d <= per[i]) {
                const a = loop[i], b = loop[(i + 1) % 4];
                return [a[0] + ((b[0] - a[0]) * d) / per[i], a[1] + ((b[1] - a[1]) * d) / per[i]];
              }
              d -= per[i];
            }
            return loop[0];
          };
          if (Math.abs(w) > 0.6) {
            const alpha = Math.min(0.9, Math.abs(w) / 6);
            for (let k = 0; k < 22; k++) {
              const u = k / 22 + s.flow; // w>0: karada yükselir → üstten denize → denizde alçalır → yerden karaya
              const [px, py] = pt(u);
              const [qx, qy] = pt(u + (w > 0 ? -0.012 : 0.012));
              c.strokeStyle = `rgba(255,255,255,${alpha})`;
              c.lineWidth = 3;
              c.beginPath(); c.moveTo(qx, qy); c.lineTo(px, py); c.stroke();
              c.fillStyle = `rgba(255,255,255,${alpha})`;
              c.fillRect(px - 3, py - 3, 6, 6);
            }
          }
          // termometreler ve basınç etiketleri
          const tl = landT(s.t), ts = seaT(s.t);
          const landLow = tl > ts;
          const thermo = (x, y, T, label) => {
            G.panel(c, x, y, 150, 58);
            G.text(c, label, x + 10, y + 20, { size: 12, color: '#ffd84a' });
            G.text(c, `${G.fmt(T, 1)}°C`, x + 10, y + 46, { size: 20, color: T > 22 ? '#ffb38a' : T < 14 ? '#bfe3ff' : '#fff' });
          };
          thermo(185, 290, tl, '🏝️ Kara');
          thermo(495, 290, ts, '🌊 Deniz');
          if (Math.abs(w) > 0.6) {
            G.text(c, landLow ? 'A' : 'Y', 150, 210, { size: 34, align: 'center', color: landLow ? '#ff6b6b' : '#5dade2' });
            G.text(c, landLow ? 'Y' : 'A', 650, 220, { size: 34, align: 'center', color: landLow ? '#5dade2' : '#ff6b6b' });
          }
          // tekne
          const bob = Math.sin(G.time * 2) * 2;
          const bx = s.x, by = SEAY + bob;
          c.fillStyle = '#7a4e25';
          c.beginPath(); c.moveTo(bx - 34, by - 12); c.lineTo(bx + 34, by - 12); c.lineTo(bx + 22, by + 6); c.lineTo(bx - 22, by + 6); c.closePath(); c.fill();
          c.fillStyle = '#5a3a1a'; c.fillRect(bx - 2, by - 78, 4, 66);
          if (s.sail) {
            c.fillStyle = '#f5f5f0';
            const bulge = Math.max(-1, Math.min(1, -w / 5)) * 16;
            c.beginPath(); c.moveTo(bx + 2, by - 76); c.quadraticCurveTo(bx + 2 + bulge + (bulge >= 0 ? 20 : -20), by - 46, bx + 2, by - 16); c.closePath(); c.fill();
            c.strokeStyle = '#ccc'; c.stroke();
          }
          const fdir = w > 0 ? -1 : 1;
          c.fillStyle = '#e74c3c';
          c.fillRect(bx + (fdir < 0 ? -18 : 2), by - 80 + Math.sin(G.time * 10) * 1.5, 16, 8);
          if (s.fish > 0) { c.fillStyle = '#f39c12'; c.fillRect(bx - 20, by - 20, 40 * s.fish, 6); }
          G.drawHero(c, bx - 16, by - 12, { u: 1.4, color: (G.player && G.player.color) || '#3aa0ff' });
          // rüzgâr paneli
          G.panel(c, G.W - 250, 12, 238, 78);
          G.text(c, `🕒 ${clock()}`, G.W - 238, 36, { size: 15, color: '#ffd84a' });
          const dirTxt = Math.abs(w) < 0.6 ? 'Durgun' : w > 0 ? '← Denizden karaya' : 'Karadan denize →';
          G.text(c, `Rüzgâr: ${dirTxt}`, G.W - 238, 58, { size: 13 });
          G.bar(c, G.W - 238, 66, 214, 12, Math.abs(w) / 8, '#5dade2');
        },
      };
    },
  });
})();

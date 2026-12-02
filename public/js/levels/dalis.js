/* Bölüm 4 – Derin Dalış: Sıvı basıncı derinlik + yoğunlukla artar ve her yönden etki eder */
(function () {
  'use strict';
  const SURF = 96, PXM = 46, DEPTH = 9, BOTTOM = SURF + DEPTH * PXM; // 510
  const LIMIT = 60; // kPa – dalış giysisinin dayanımı
  const OXY = 75;
  const ROUNDS = [
    { name: 'Mavi Göl', liquid: 'Su', d: 1.0, top: '#3d8fd6', deep: '#0b2d55', chests: [[250, 2], [470, 4], [680, 5.3], [860, 7.6]] },
    { name: 'Yağ Gölü', liquid: 'Bitkisel yağ', d: 0.8, top: '#e2c24a', deep: '#7a5a0a', chests: [[260, 3], [470, 6], [680, 7.2], [860, 8.8]] },
    { name: 'Şurup Gölü', liquid: 'Şeker şurubu', d: 1.3, top: '#b5652b', deep: '#3d1404', chests: [[250, 1.5], [470, 3], [680, 4.2], [860, 6.0]] },
  ];
  const AFTER = [
    'Suda en fazla <b>6 metreye</b> inebildin; daha derinde basınç giysinin dayanımını aştı.',
    'Yağ sudan <b>daha az yoğun</b>. Aynı derinlikte daha az basınç yaptı, bu yüzden <b>7,5 metreye</b> kadar inebildin!',
    'Şurup çok yoğun! Basınç sadece <b>4,6 metrede</b> sınıra ulaştı. Yoğunluk artınca sıvı basıncı artar.',
  ];

  G.LEVELS.push({
    id: 'dalis',
    no: 4,
    title: 'Derin Dalış',
    topic: 'Sıvı Basıncı',
    emoji: '🤿',
    tile: 'chest',
    desc: 'Üç farklı gölün dibindeki hazine sandıklarını topla.',
    card: {
      title: 'Basınç Her Yönden',
      text: 'Sıvı içindeki bir cisme basınç <b>her yönden</b> etki eder. Derine indikçe basınç artar; aynı derinlikte <b>yoğunluğu büyük</b> sıvının basıncı daha fazladır.<br>Dalgıçlar bu yüzden özel giysiler giyer, denizaltıların gövdesi çok sağlam yapılır, derin deniz canlılarının vücutları bu basınca uyumludur.',
    },
    create() {
      const s = { r: 0, x: 540, y: SURF - 30, vx: 0, vy: 0, oxy: OXY, crack: 0, pen: 0, got: [], state: 'swim', scores: [], warn: 0, bub: 0 };
      const color = (G.player && G.player.color) || '#3aa0ff';
      const R = () => ROUNDS[s.r];
      const depth = () => Math.max(0, Math.min(DEPTH, (s.y - SURF) / PXM));
      const P = () => R().d * 10 * depth();
      const maxDepth = () => LIMIT / (R().d * 10);
      const reachable = () => R().chests.filter((ch) => ch[1] < maxDepth() + 0.2).length;

      const ui = G.ui;
      ui.clear();
      const gM = ui.group('🕹️ Yüz (ok tuşları / WASD)');
      const pad = G.el('div', { class: 'dpad' });
      gM.appendChild(pad);
      ui.hold(pad, '▲', 'ArrowUp', 'sq up');
      ui.hold(pad, '◀', 'ArrowLeft', 'sq left');
      ui.hold(pad, '▼', 'ArrowDown', 'sq down');
      ui.hold(pad, '▶', 'ArrowRight', 'sq right');
      const gE = ui.group('🏁 Tur');
      ui.btn(gE, '⬆ Yüzeye çık ve turu bitir', () => { if (s.state === 'swim' || s.state === 'pulled') endRound(); });

      function refresh() {
        G.hudInfo(`🌊 Tur ${s.r + 1}/3: <b>${R().name}</b> · 💰 Sandık: <b>${s.got.length}/${R().chests.length}</b> · ⚠️ Zorlanma: <b>${s.pen}</b>`);
      }
      refresh();
      G.say('Göllerin dibinde hazine sandıkları var! 🤿 Ama dikkat: dalış giysin en fazla <b>60 kPa</b> basınca dayanır. Sağ üstteki basınç göstergesini izle. Hepsini toplayabilecek misin?');

      function endRound() {
        if (s.state === 'end') return;
        s.state = 'end';
        const sc = Math.max(100, Math.min(1000, (s.got.length / reachable()) * 800 + Math.floor(s.oxy) * 3 - s.pen * 120));
        s.scores.push(sc);
        G.sfx.ok();
        G.say(`${AFTER[s.r]} 💰 ${s.got.length} sandık topladın.`);
        G.later(() => {
          s.r++;
          if (s.r >= ROUNDS.length) {
            G.finish(s.scores.reduce((a, b) => a + b, 0) / s.scores.length);
            return;
          }
          Object.assign(s, { x: 540, y: SURF - 30, vx: 0, vy: 0, oxy: OXY, crack: 0, pen: 0, got: [], state: 'swim', warn: 0 });
          G.say(s.r === 1
            ? 'Şimdi <b>yağ gölü</b>! Yağ, sudan daha az yoğundur (0,8 g/cm³). Giysin yine 60 kPa\'ya dayanıyor. Sence daha derine inebilir misin?'
            : 'Son göl: <b>şurup gölü</b>! Şurup sudan çok daha yoğun (1,3 g/cm³). Dikkatli ol!');
          refresh();
        }, 4200);
      }

      return {
        update(dt) {
          if (s.state === 'end') return;
          const h = depth();
          if (s.state === 'pulled') {
            s.vy = -300;
            s.vx *= 0.9;
            s.y += s.vy * dt;
            if (s.y <= SURF + 4) { s.state = 'swim'; s.vy = 0; }
          } else {
            const ax = (G.down('ArrowRight', 'KeyD') ? 1 : 0) - (G.down('ArrowLeft', 'KeyA') ? 1 : 0);
            const ay = (G.down('ArrowDown', 'KeyS') ? 1 : 0) - (G.down('ArrowUp', 'KeyW') ? 1 : 0);
            s.vx += ax * 520 * dt;
            s.vy += ay * 520 * dt;
            if (s.y < SURF) s.vy += 700 * dt; // havadaysa düşer
            else s.vy -= 30 * dt; // hafif kaldırma
            const drag = Math.max(0, 1 - 3 * dt);
            s.vx *= drag;
            s.vy *= drag;
            const vmax = 150;
            s.vx = Math.max(-vmax, Math.min(vmax, s.vx));
            s.vy = Math.max(-vmax, Math.min(s.y < SURF ? 400 : vmax, s.vy));
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            // giysi daha derine izin vermez
            const hardY = SURF + (maxDepth() + 0.25) * PXM;
            if (s.y > hardY) { s.y = hardY; s.vy = Math.min(0, s.vy); }
          }
          s.x = Math.max(30, Math.min(930, s.x));
          s.y = Math.max(SURF - 40, Math.min(BOTTOM - 20, s.y));
          // basınç kontrolü
          const p = P();
          if (p > LIMIT && s.state === 'swim') {
            s.crack += dt / 1.2;
            s.warn += dt;
            if (s.warn > 0.25) { s.warn = 0; G.beep(880, 0.06, 'square', 0.04); }
            if (s.crack >= 1) {
              s.crack = 0;
              s.pen++;
              s.state = 'pulled';
              G.sfx.fail();
              G.say(`Giysin zorlandı! ⚠️ ${G.fmt(h, 1)} m derinlikte basınç <b>${G.fmt(p, 0)} kPa</b> oldu. Halat seni yukarı çekti. Bu sıvıda daha derine inemezsin.`);
              refresh();
            }
          } else s.crack = Math.max(0, s.crack - dt * 0.6);
          // oksijen
          if (h > 0.3) s.oxy -= dt;
          if (s.oxy <= 0) {
            s.oxy = 0;
            G.say('Oksijenin bitti! Yüzeye çıkıyorsun.');
            endRound();
            return;
          }
          // sandıklar
          R().chests.forEach((ch, i) => {
            if (s.got.includes(i)) return;
            const cy = SURF + ch[1] * PXM;
            if (Math.hypot(s.x - ch[0], s.y - cy) < 30) {
              s.got.push(i);
              G.sfx.coin();
              G.burst(ch[0], cy, 22, ['#ffd84a', '#fff3b0'], { speed: 140, g: -40 });
              refresh();
              if (s.got.length >= reachable()) G.say('Ulaşabildiğin bütün sandıkları topladın! 🎉 Yüzeye çıkıp turu bitirebilirsin.');
            }
          });
          if (s.got.length >= reachable() && h < 0.3 && s.state === 'swim') endRound();
          // kabarcıklar
          s.bub += dt;
          if (h > 0.3 && s.bub > 0.5) {
            s.bub = 0;
            G.parts.push({ x: s.x + 6, y: s.y - 34, vx: 0, vy: -60, life: 1.4, max: 1.4, c: 'rgba(255,255,255,0.8)', s: 5, g: -20 });
          }
        },
        draw(c) {
          const rd = R();
          G.sky(c, '#7cc4ff', '#cfeaff');
          G.clouds(c, 20, 3, 6);
          // sıvı
          const g = c.createLinearGradient(0, SURF, 0, BOTTOM);
          g.addColorStop(0, rd.top);
          g.addColorStop(1, rd.deep);
          c.fillStyle = g;
          c.fillRect(0, SURF, G.W, BOTTOM - SURF);
          c.fillStyle = 'rgba(255,255,255,0.4)';
          for (let x = 0; x < G.W; x += 30) c.fillRect(x + ((G.time * 15) % 30), SURF, 14, 3);
          // dip
          for (let x = 0; x < G.W; x += 30) { G.tile(c, 'sand', x, BOTTOM, 30); G.tile(c, 'dirt', x, BOTTOM + 30, 30); }
          // sandıklar ve kaya sütunları
          rd.chests.forEach((ch, i) => {
            const cy = SURF + ch[1] * PXM;
            for (let y = cy + 14; y < BOTTOM; y += 24) G.tile(c, 'rock', ch[0] - 18, y, 36, Math.min(24, BOTTOM - y));
            if (!s.got.includes(i)) G.tile(c, 'chest', ch[0] - 14, cy - 14, 28);
          });
          // tekne
          for (let x = 380; x < 510; x += 26) G.tile(c, 'planks', x, SURF - 20, 26, 20);
          c.fillStyle = '#6b4423';
          c.fillRect(440, SURF - 70, 5, 50);
          c.fillStyle = '#fff';
          c.beginPath(); c.moveTo(445, SURF - 68); c.lineTo(480, SURF - 30); c.lineTo(445, SURF - 30); c.fill();
          // halat
          c.strokeStyle = 'rgba(240,230,200,0.8)';
          c.lineWidth = 2;
          c.beginPath(); c.moveTo(500, SURF - 20); c.lineTo(s.x, s.y - 20); c.stroke();
          // derinlik cetveli
          for (let m = 0; m <= DEPTH; m++) {
            const y = SURF + m * PXM;
            c.fillStyle = 'rgba(255,255,255,0.7)';
            c.fillRect(G.W - 26, y - 1, 26, 2);
            if (m > 0) G.text(c, `${m} m`, G.W - 30, y + 5, { size: 12, align: 'right' });
          }
          // dalgıç
          G.drawHero(c, s.x, s.y + 40, { u: 2.4, color, diver: true, phase: G.time * 6, shoeW: 7, shoeCol: '#f1c40f' });
          // her yönden basınç okları
          const p = P();
          if (depth() > 0.05) {
            const len = 4 + p * 0.55;
            const over = p > LIMIT;
            c.strokeStyle = over ? '#ff5252' : 'rgba(255,255,255,0.9)';
            c.fillStyle = c.strokeStyle;
            c.lineWidth = 3;
            for (let k = 0; k < 8; k++) {
              const a = (k * Math.PI) / 4;
              const r0 = 46, r1 = 46 + len;
              const cx = s.x, cy = s.y;
              c.beginPath();
              c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
              c.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
              c.stroke();
              c.beginPath();
              c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
              c.lineTo(cx + Math.cos(a + 0.12) * (r0 + 9), cy + Math.sin(a + 0.12) * (r0 + 9));
              c.lineTo(cx + Math.cos(a - 0.12) * (r0 + 9), cy + Math.sin(a - 0.12) * (r0 + 9));
              c.fill();
            }
          }
          if (s.crack > 0) {
            c.fillStyle = `rgba(255,0,0,${0.25 * s.crack})`;
            c.fillRect(0, 0, G.W, G.H);
            G.text(c, 'GİYSİ ZORLANIYOR!', G.W / 2, 150, { size: 28, align: 'center', color: '#ffdddd' });
          }
          // bilgi paneli
          G.panel(c, 12, 12, 330, 108);
          G.text(c, `${rd.name} · ${rd.liquid}`, 24, 34, { size: 15, color: '#ffd84a' });
          G.text(c, `Yoğunluk: ${G.fmt(rd.d, 1)} g/cm³   Derinlik: ${G.fmt(depth(), 1)} m`, 24, 55, { size: 13 });
          G.text(c, 'Oksijen', 24, 80, { size: 13 });
          G.bar(c, 100, 69, 230, 12, s.oxy / OXY, s.oxy > 20 ? '#3498db' : '#e74c3c');
          G.text(c, 'Giysi', 24, 104, { size: 13 });
          G.bar(c, 100, 93, 230, 12, s.crack, '#e74c3c');
          // basınç göstergesi
          const gx = 840, gy = 70, gr = 52;
          c.fillStyle = 'rgba(18,18,26,0.8)';
          c.beginPath(); c.arc(gx, gy, gr + 8, 0, Math.PI * 2); c.fill();
          const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
          const ang = (v) => a0 + (a1 - a0) * Math.min(1, v / 100);
          c.lineWidth = 10;
          c.strokeStyle = '#2ecc71';
          c.beginPath(); c.arc(gx, gy, gr - 6, a0, ang(LIMIT)); c.stroke();
          c.strokeStyle = '#e74c3c';
          c.beginPath(); c.arc(gx, gy, gr - 6, ang(LIMIT), a1); c.stroke();
          c.strokeStyle = '#fff';
          c.lineWidth = 3;
          c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(ang(p)) * (gr - 4), gy + Math.sin(ang(p)) * (gr - 4)); c.stroke();
          G.text(c, `${G.fmt(p, 0)} kPa`, gx, gy + 30, { size: 14, align: 'center' });
          G.text(c, 'BASINÇ', gx, gy - 14, { size: 11, align: 'center', color: '#ffd84a' });
        },
      };
    },
  });
})();

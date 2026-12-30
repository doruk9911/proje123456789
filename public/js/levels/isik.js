/* Mevsimler 1 – Işık Avcısı: Işınların geliş açısı ve birim alana düşen enerji */
(function () {
  'use strict';
  const D2R = Math.PI / 180;
  const C = { x: 600, y: 330 }; // panelin dönme noktası
  const LP = 230; // panel uzunluğu
  const W = 110; // ışın demeti genişliği
  const GY = 440;
  const ROUNDS = [
    { name: 'Yaz öğlesi', phi: 72, beta: 40, cap: 100 },
    { name: 'Kış öğlesi', phi: 152, beta: 0, cap: 100 },
    { name: 'Bütün bir gün', phi: 168, sweep: true, beta: 0, cap: 260 },
  ];
  const INTRO = [
    'Köyün bataryası boş! 🔋 Güneş panelini <b>◀ ▶</b> ile çevir ve ışığı yakala. Paneldeki sarı lekeye ve <b>enerji yoğunluğuna</b> dikkat et!',
    'Şimdi <b>kış</b>. Güneş öğlen bile alçakta. Paneli nasıl çevirmen gerek?',
    'Son görev: <b>bütün bir gün</b>! Güneş doğudan doğup batıya ilerliyor. Batmadan önce bataryayı doldurmak için Güneş\'i takip et! (Bu sefer batarya büyük.)',
  ];
  const WIN = [
    'Batarya doldu! ⚡ Işınlar panele <b>dik</b> gelince ışık en küçük alana toplanıyor, her santimetrekareye en çok enerji düşüyor.',
    'Süper! Kışın ışınlar yere <b>eğik</b> gelir: Aynı ışık daha <b>geniş bir alana</b> yayılır, bu yüzden yer az ısınır. Soldaki küçük ekranda yerdeki lekeye bak!',
    'Harika takip! Sabah ve akşam Güneş alçakta, ışınlar eğik; öğlen yüksekte, ışınlar dike yakın. Gün içindeki sıcaklık farkı da bundan!',
  ];

  G.LEVELS.push({
    id: 'isik',
    unit: 'mevsim',
    no: 1,
    title: 'Işık Avcısı',
    topic: 'Güneş Işınlarının Geliş Açısı',
    emoji: '☀️',
    tile: 'gold',
    desc: 'Güneş panelini çevirip ışığı yakala, köyün bataryasını doldur.',
    card: {
      title: 'Işınların Açısı',
      text: 'Güneş ışınları bir yüzeye ne kadar <b>dik</b> gelirse <b>birim alana düşen enerji</b> o kadar fazla olur, yüzey o kadar ısınır.<br><b>Eğik</b> gelen ışınlar aynı enerjiyi daha geniş bir alana yayar.<br>Yazın Güneş gökyüzünde yüksektedir, ışınlar dike yakın gelir. Kışın alçaktadır, ışınlar eğik gelir. Güneş panelleri bu yüzden Güneş\'e dönük eğilir.',
    },
    create() {
      const s = { r: 0, beta: 0, phi: 0, charge: 0, t: 0, state: 'play', scores: [], fails: 0 };
      const RD = () => ROUNDS[s.r];
      function startRound() {
        s.beta = RD().beta;
        s.phi = RD().phi;
        s.charge = 0;
        s.t = 0;
        s.state = 'play';
        refresh();
      }
      const ui = G.ui;
      ui.clear();
      const gP = ui.group('🔆 Paneli çevir (← → tuşları da olur)');
      ui.hold(gP, '↺ Sola eğ', 'ArrowLeft');
      ui.hold(gP, 'Sağa eğ ↻', 'ArrowRight');
      function refresh() {
        G.hudInfo(`🎯 Görev ${s.r + 1}/3: <b>${RD().name}</b> · 🔋 <b>%${Math.round((s.charge / RD().cap) * 100)}</b>`);
      }
      const cosi = () => Math.sin((s.phi - s.beta) * D2R);
      const elev = () => (s.phi <= 90 ? s.phi : 180 - s.phi);
      startRound();
      G.say(INTRO[0]);

      return {
        update(dt) {
          if (s.state !== 'play') return;
          s.t += dt;
          const dir = (G.down('ArrowLeft', 'KeyA') ? 1 : 0) - (G.down('ArrowRight', 'KeyD') ? 1 : 0);
          s.beta = Math.max(-80, Math.min(80, s.beta + dir * 45 * dt));
          if (RD().sweep) {
            s.phi -= dt * 5.2;
            if (s.phi <= 12) {
              s.state = 'wait';
              s.fails++;
              G.sfx.fail();
              G.say('Güneş battı, batarya dolmadı! 🌙 Tekrar dene: Güneş ilerledikçe paneli de çevirmeyi unutma.');
              G.later(startRound, 2500);
              return;
            }
          }
          const ci = cosi();
          const rate = 32 * Math.pow(Math.max(0, Math.min(1, (ci - 0.6) / 0.4)), 2);
          s.charge += rate * dt;
          if (Math.floor(s.t * 4) !== Math.floor((s.t - dt) * 4)) refresh();
          if (s.charge >= RD().cap) {
            s.charge = RD().cap;
            s.state = 'win';
            G.sfx.ok();
            G.burst(C.x, C.y, 30, ['#ffd84a', '#fff7b0', '#ffffff'], { speed: 180 });
            const sc = RD().sweep ? Math.max(120, 340 - 70 * s.fails) : Math.max(100, 330 - 12 * Math.max(0, s.t - 5));
            s.scores.push(sc);
            G.say(WIN[s.r]);
            refresh();
            G.later(() => {
              s.r++;
              if (s.r >= ROUNDS.length) {
                G.finish(Math.min(1000, s.scores.reduce((a, b) => a + b, 0)));
                return;
              }
              startRound();
              G.say(INTRO[s.r]);
            }, 3500);
          }
        },
        draw(c) {
          const e = elev();
          const day = Math.min(1, e / 25);
          const top = `rgb(${Math.round(30 + 90 * day)},${Math.round(40 + 140 * day)},${Math.round(90 + 150 * day)})`;
          G.sky(c, top, day > 0.5 ? '#ffe6b3' : '#f0a05a');
          G.mountains(c, 380, 'rgba(120,150,110,0.7)', 31, 40, 110);
          // zemin
          for (let x = 0; x < G.W; x += 30) for (let y = GY, row = 0; y < G.H; y += 30, row++) G.tile(c, row === 0 ? 'grass' : 'dirt', x, y, 30);
          // güneş
          const sx = Math.cos(s.phi * D2R), sy = -Math.sin(s.phi * D2R);
          const sunX = Math.max(40, Math.min(G.W - 40, C.x + sx * 330));
          const sunY = Math.max(40, C.y + sy * 330);
          const drawSun = () => {
            c.fillStyle = 'rgba(255,230,120,0.35)';
            c.fillRect(sunX - 44, sunY - 44, 88, 88);
            c.fillStyle = '#ffd84a';
            c.fillRect(sunX - 32, sunY - 32, 64, 64);
            c.fillStyle = '#fff3a0';
            c.fillRect(sunX - 20, sunY - 20, 40, 40);
          };
          drawSun();
          // panel yönü
          const ux = Math.cos(s.beta * D2R), uy = -Math.sin(s.beta * D2R);
          const ci = cosi();
          // ışın demeti
          if (ci > 0.02) {
            const F = Math.min(LP, W / ci);
            const p1 = { x: C.x - (ux * F) / 2, y: C.y - (uy * F) / 2 };
            const p2 = { x: C.x + (ux * F) / 2, y: C.y + (uy * F) / 2 };
            c.fillStyle = 'rgba(255,236,120,0.35)';
            c.beginPath();
            c.moveTo(p1.x, p1.y);
            c.lineTo(p2.x, p2.y);
            c.lineTo(p2.x + sx * 1500, p2.y + sy * 1500);
            c.lineTo(p1.x + sx * 1500, p1.y + sy * 1500);
            c.closePath();
            c.fill();
            // ışın çizgileri
            c.strokeStyle = 'rgba(255,220,60,0.8)';
            c.lineWidth = 2;
            for (let k = 0; k <= 4; k++) {
              const px = p1.x + ((p2.x - p1.x) * k) / 4, py = p1.y + ((p2.y - p1.y) * k) / 4;
              c.beginPath();
              c.moveTo(px + sx * 300, py + sy * 300);
              c.lineTo(px, py);
              c.stroke();
            }
          }
          // direk + panel
          c.fillStyle = '#5e3d1f';
          c.fillRect(C.x - 5, C.y, 10, GY - C.y);
          c.save();
          c.translate(C.x, C.y);
          c.rotate(-s.beta * D2R);
          c.fillStyle = '#1f3b6e';
          c.fillRect(-LP / 2, -8, LP, 12);
          c.fillStyle = '#4a7bd0';
          for (let k = -LP / 2 + 4; k < LP / 2 - 4; k += 23) c.fillRect(k, -6, 19, 7);
          if (ci > 0.02) {
            const F = Math.min(LP, W / ci);
            c.fillStyle = `rgba(255,240,90,${0.25 + 0.65 * Math.max(0, (ci - 0.3) / 0.7)})`;
            c.fillRect(-F / 2, -10, F, 9);
          }
          c.restore();
          // batarya + kablo
          c.strokeStyle = '#222';
          c.lineWidth = 3;
          c.beginPath(); c.moveTo(C.x, GY - 4); c.lineTo(800, GY - 4); c.stroke();
          const frac = s.charge / RD().cap;
          c.fillStyle = '#222';
          c.fillRect(790, GY - 90, 60, 90);
          c.fillRect(808, GY - 100, 24, 10);
          c.fillStyle = frac > 0.99 ? '#2ecc71' : '#f1c40f';
          c.fillRect(796, GY - 6 - 78 * frac, 48, 78 * frac);
          G.text(c, `%${Math.round(frac * 100)}`, 820, GY - 104 - 8, { size: 14, align: 'center' });
          // köy evi
          for (let yy = GY - 52; yy < GY; yy += 26) for (let xx = 870; xx < 948; xx += 26) G.tile(c, 'planks', xx, yy, 26);
          c.fillStyle = '#7a2e1d';
          c.fillRect(862, GY - 64, 94, 12);
          c.fillStyle = frac > 0.99 ? '#ffe066' : '#333a44';
          c.fillRect(900, GY - 40, 18, 14);
          // ölçer paneli
          G.panel(c, 294, 12, 250, 96);
          G.text(c, 'ENERJİ YOĞUNLUĞU', 306, 34, { size: 13, color: '#ffd84a' });
          G.text(c, `Panele düşen: %${Math.round(Math.max(0, ci) * 100)}`, 306, 56, { size: 14, color: ci > 0.9 ? '#8dff9a' : '#fff' });
          G.bar(c, 306, 66, 226, 14, Math.max(0, ci), ci > 0.9 ? '#2ecc71' : ci > 0.6 ? '#f1c40f' : '#e74c3c');
          G.text(c, `Güneş yüksekliği: ${Math.round(e)}°`, 306, 98, { size: 12, color: '#ddd', bold: false });
          // yerdeki leke gösterimi
          G.panel(c, 12, 12, 270, 160);
          G.text(c, 'AYNI IŞIK YERE DÜŞÜNCE', 24, 32, { size: 12, color: '#ffd84a' });
          const gx = 140, gy = 140, bw = 34;
          const foot = Math.min(240, bw / Math.max(0.05, Math.sin(e * D2R)));
          c.fillStyle = '#6dbb45';
          c.fillRect(20, gy, 254, 8);
          const dx = Math.cos(e * D2R) * (s.phi <= 90 ? 1 : -1), dy = -Math.sin(e * D2R);
          c.fillStyle = 'rgba(255,236,120,0.55)';
          c.save();
          c.beginPath(); c.rect(14, 40, 266, 100); c.clip();
          c.beginPath();
          c.moveTo(gx - foot / 2, gy);
          c.lineTo(gx + foot / 2, gy);
          c.lineTo(gx + foot / 2 + dx * 200, gy + dy * 200);
          c.lineTo(gx - foot / 2 + dx * 200, gy + dy * 200);
          c.closePath();
          c.fill();
          c.restore();
          c.fillStyle = '#ffd84a';
          c.fillRect(gx - foot / 2, gy - 3, foot, 4);
          const temp = Math.round(4 + 30 * Math.sin(e * D2R));
          G.text(c, `Leke: ${Math.round(foot)} birim · Isınma: ${temp}°C`, 24, 166, { size: 12, color: temp > 25 ? '#ffb38a' : '#bfe3ff' });
        },
      };
    },
  });
})();

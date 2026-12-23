/* Bölüm 2 – Buz Kırıcı: Katı basıncı (küçük yüzey veya büyük kuvvet → büyük basınç) */
(function () {
  'use strict';
  const TOOLS = [
    { name: 'Tokmak', area: 50, icon: '🔨' },
    { name: 'Balta', area: 10, icon: '🪓' },
    { name: 'Kazma Ucu', area: 2, icon: '⛏️' },
  ];
  const ICES = [
    { name: 'İnce Buz', str: 40, x: 360, th: 16 },
    { name: 'Kalın Buz', str: 100, x: 590, th: 30 },
    { name: 'Buzul', str: 300, x: 820, th: 48 },
  ];
  const MAXF = 1200; // N – en güçlü vuruş
  const GY = 380;

  G.LEVELS.push({
    id: 'buz',
    no: 2,
    title: 'Buz Kırıcı',
    topic: 'Katı Basıncı',
    emoji: '🧊',
    tile: 'ice',
    desc: 'Donmuş gölde balık tutmak için buzu en az yorularak kır.',
    card: {
      title: 'Sivri Uçların Gücü',
      text: 'Kuvvet <b>küçük bir yüzeye</b> uygulanırsa basınç <b>çok büyür</b>. Kuvvet artarsa da basınç artar.<br>Çivi, iğne, raptiye, bıçak, balta ve kazma uçları bu yüzden <b>sivri ve keskindir</b>: Az kuvvetle büyük basınç oluşturup kolayca batarlar.',
    },
    create() {
      const s = {
        idx: 0, tool: 0, energy: 100, used: 0, hx: 120, phase: 0, state: 'walk',
        charging: false, pt: 0, power: 0, swing: 0, crack: [0, 0, 0], broken: [false, false, false],
        last: null, jump: null, tired: 0,
      };
      const color = (G.player && G.player.color) || '#3aa0ff';
      const r = G.rng(42);
      const crackLines = ICES.map(() => Array.from({ length: 8 }, () => ({ a: r() * Math.PI, l: 10 + r() * 40 })));
      const fish = [0, 1, 2, 3].map((i) => ({ x: 250 + i * 180, y: 450 + (i % 2) * 40, sp: 30 + i * 8, ph: i }));

      const ui = G.ui;
      ui.clear();
      const gT = ui.group('🧰 Alet');
      const toolBtns = TOOLS.map((t, i) =>
        ui.btn(gT, `${t.icon} ${t.name}<small>uç: ${t.area} cm²</small>`, () => {
          if (s.charging) return;
          s.tool = i;
          refresh();
        }, 'small')
      );
      const gH = ui.group('💥 Vur: basılı tut, güç dolunca bırak (Boşluk tuşu da olur)');
      ui.hold(gH, 'VUR!', 'Space', 'big go');

      function refresh() {
        toolBtns.forEach((b, i) => b.classList.toggle('sel', i === s.tool));
        G.hudInfo(`🎣 Açılan delik: <b>${s.broken.filter(Boolean).length}/3</b> · ⚡ Harcanan enerji: <b>${Math.round(s.used)}</b>`);
      }
      refresh();
      G.say('Göl donmuş, köyün balığa ihtiyacı var! Üç farklı buzu kırıp delik açmalısın. Her vuruş enerji harcatır: <b>güçlü vuruş = çok enerji</b>. En az enerjiyle bitirmeye çalış!');

      const ice = () => ICES[s.idx];
      function strike() {
        const F = Math.round(s.power * MAXF);
        s.swing = 0.25;
        if (F < 30) return;
        const t = TOOLS[s.tool];
        const P = F / t.area;
        const cost = F / 40;
        s.used += cost;
        s.energy -= cost;
        s.last = { F, A: t.area, P, ok: P > ice().str };
        G.sfx.hit();
        if (P > ice().str) {
          s.broken[s.idx] = true;
          s.state = 'broke';
          G.sfx.coin();
          G.burst(ice().x, GY, 30, ['#e8fbff', '#9fd8ef', '#ffffff'], { speed: 220, angle: -Math.PI / 2, spread: 2.2 });
          s.jump = { x: ice().x, y: GY + 20, vy: -360, t: 0 };
          G.say(`Kırıldı! 🎉 ${F} N kuvvet, ${t.area} cm² uca yoğunlaştı: <b>${G.fmt(P, 0)} N/cm²</b> basınç! (${ice().name}: ${ice().str} N/cm²'ye dayanıyordu)`);
          G.later(() => {
            s.idx++;
            if (s.idx >= ICES.length) {
              s.state = 'done';
              const score = Math.max(150, Math.min(1000, 1200 - s.used * 10));
              G.say(`Üç delik de açıldı! Toplam <b>${Math.round(s.used)}</b> enerji harcadın. Balık ziyafeti! 🐟`);
              G.later(() => G.finish(score), 1500);
            } else {
              s.state = 'walk';
            }
            refresh();
          }, 1600);
        } else {
          s.crack[s.idx] = Math.max(s.crack[s.idx], P / ice().str);
          G.sfx.crack();
          if (s.tool === 0) G.say('Tok! Tokmağın ucu çok geniş. Kuvvet geniş yüzeye yayılınca buza yapılan basınç küçük kalıyor. 🤔');
          else if (P > ice().str * 0.6) G.say('Çok az kaldı! Biraz daha güçlü vur ya da daha <b>sivri</b> bir uç dene.');
          else G.say('Buz sadece çizildi. Basınç yetmedi: ya kuvveti artır ya da yüzey alanını küçült!');
          G.burst(ice().x, GY, 8, ['#e8fbff', '#9fd8ef'], { speed: 90, angle: -Math.PI / 2, spread: 2 });
        }
        if (s.energy <= 0) {
          s.energy = 100;
          s.tired++;
          G.say('Çok yoruldun ve biraz dinlendin 😮‍💨 (Harcanan enerji puanını düşürdü.) Daha az kuvvetle iş görecek bir yol bul!');
        }
        refresh();
      }

      return {
        update(dt) {
          if (s.swing > 0) s.swing -= dt;
          if (s.jump) {
            s.jump.vy += 700 * dt;
            s.jump.y += s.jump.vy * dt;
            s.jump.t += dt;
            if (s.jump.t > 1.5) s.jump = null;
          }
          for (const f of fish) f.x = 250 + ((f.ph * 180 + G.time * f.sp) % 680);
          if (s.state === 'walk') {
            const tx = ice().x - 58;
            if (s.hx < tx) {
              s.hx = Math.min(tx, s.hx + 160 * dt);
              s.phase += dt * 11;
            } else {
              s.phase = 0;
              s.state = 'aim';
              G.say(`<b>${ice().name}</b>: Bu buz ${ice().str} N/cm²'den büyük basınçta kırılır. Hangi aletle, ne kadar güçlü vuracaksın?`);
            }
            return;
          }
          if (s.state !== 'aim') return;
          const held = G.down('Space');
          if (held && !s.charging) {
            s.charging = true;
            s.pt = 0;
          }
          if (s.charging) {
            s.pt += dt;
            s.power = 1 - Math.abs(((s.pt / 1.6) % 1) * 2 - 1);
            if (!held) {
              s.charging = false;
              strike();
              s.power = 0;
            }
          }
        },

        draw(c) {
          G.sky(c, '#5d7fb5', '#d8e6f7');
          G.mountains(c, 320, '#b9c7dc', 5, 40, 150);
          G.mountains(c, 350, '#9eafc9', 9, 30, 100);
          G.clouds(c, 40, 3, 6);
          // kıyı
          for (let x = 0; x < 220; x += 26) for (let y = GY, row = 0; y < G.H; y += 26, row++) G.tile(c, row === 0 ? 'snowdirt' : 'dirt', x, y, 26);
          // su
          c.fillStyle = '#1d4a72';
          c.fillRect(220, GY, G.W - 220, G.H - GY);
          for (const f of fish) {
            c.fillStyle = '#f39c12';
            c.fillRect(f.x, f.y, 22, 10);
            c.fillRect(f.x - 8, f.y - 2, 8, 14);
            c.fillStyle = '#000';
            c.fillRect(f.x + 16, f.y + 2, 3, 3);
          }
          // buz tabakası
          for (let x = 220; x < G.W; x += 20) G.tile(c, 'ice', x, GY, 20, 14);
          ICES.forEach((ic, i) => {
            if (s.broken[i]) {
              c.fillStyle = '#163d60';
              c.fillRect(ic.x - 26, GY, 52, ic.th);
              c.fillStyle = 'rgba(255,255,255,0.3)';
              c.fillRect(ic.x - 20, GY + 4 + Math.sin(G.time * 3) * 2, 40, 3);
            } else {
              for (let x = ic.x - 60; x < ic.x + 60; x += 20) G.tile(c, 'ice', x, GY, 20, ic.th);
              const k = Math.floor(Math.min(1, s.crack[i]) * 8);
              c.strokeStyle = 'rgba(255,255,255,0.9)';
              c.lineWidth = 2;
              for (let j = 0; j < k; j++) {
                const L = crackLines[i][j];
                c.beginPath();
                c.moveTo(ic.x, GY + 2);
                c.lineTo(ic.x + Math.cos(L.a) * L.l, GY + 2 + Math.sin(L.a) * Math.min(ic.th - 4, L.l * 0.5));
                c.stroke();
              }
            }
            G.text(c, ic.name, ic.x, GY - 120, { size: 14, align: 'center', color: i === s.idx ? '#ffd84a' : '#fff' });
            G.text(c, `${ic.str} N/cm²`, ic.x, GY - 102, { size: 12, align: 'center', color: '#e0f4ff' });
          });
          if (s.jump) {
            c.fillStyle = '#f39c12';
            c.fillRect(s.jump.x - 11, s.jump.y - 5, 22, 10);
            c.fillRect(s.jump.x - 19, s.jump.y - 7, 8, 14);
          }
          // kahraman + alet
          G.drawHero(c, s.hx, GY, { u: 3, color, phase: s.phase });
          const hx = s.hx + 16, hy = GY - 45;
          let ang;
          if (s.swing > 0) ang = 0.95 - (s.swing / 0.25) * 0.4;
          else if (s.charging) ang = -0.4 - s.power * 1.5;
          else ang = -0.4;
          c.save();
          c.translate(hx, hy);
          c.rotate(ang);
          c.fillStyle = '#7a5230';
          c.fillRect(0, -3, 52, 6);
          c.fillStyle = '#9aa3ad';
          c.strokeStyle = '#4a4f55';
          c.lineWidth = 2;
          c.beginPath();
          if (s.tool === 0) c.rect(46, -12, 16, 24);
          else if (s.tool === 1) {
            c.moveTo(46, -11); c.lineTo(54, -11); c.lineTo(66, 0); c.lineTo(54, 11); c.lineTo(46, 11);
          } else {
            c.moveTo(46, -6); c.lineTo(72, 0); c.lineTo(46, 6);
          }
          c.closePath();
          c.fill();
          c.stroke();
          c.restore();
          // panel
          const t = TOOLS[s.tool];
          const F = Math.round(s.power * MAXF);
          const P = F / t.area;
          const str = ice() ? ice().str : 1;
          G.panel(c, 12, 12, 360, 132);
          G.text(c, 'VURUŞ ÖLÇER', 24, 34, { size: 15, color: '#ffd84a' });
          G.text(c, `Enerji`, 24, 56, { size: 13 });
          G.bar(c, 90, 45, 270, 12, s.energy / 100, s.energy > 30 ? '#f1c40f' : '#e74c3c');
          G.text(c, `Kuvvet: ${F} N`, 24, 80, { size: 13 });
          G.bar(c, 150, 69, 210, 12, s.power, '#3498db');
          G.text(c, `Basınç: ${G.fmt(P, 0)} N/cm²  (uç ${t.area} cm²)`, 24, 104, { size: 13, color: P > str ? '#8dff9a' : '#fff' });
          G.bar(c, 24, 112, 336, 14, P / (str * 2), P > str ? '#2ecc71' : '#e67e22');
          c.fillStyle = '#fff';
          c.fillRect(24 + 168 - 1, 108, 3, 22);
          G.text(c, 'kırılma sınırı', 196, 140, { size: 11, color: '#ddd', bold: false });
          if (s.last) {
            G.panel(c, 600, 12, 348, 50);
            G.text(c, `Son vuruş: ${s.last.F} N ÷ ${s.last.A} cm² = ${G.fmt(s.last.P, 0)} N/cm²`, 612, 42, { size: 13, color: s.last.ok ? '#8dff9a' : '#ffb3b3' });
          }
        },
      };
    },
  });
})();

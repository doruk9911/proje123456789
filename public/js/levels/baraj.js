/* Bölüm 3 – Baraj Ustası: Sıvı basıncı derinliğe ve yoğunluğa bağlıdır, kabın şekline bağlı değildir */
(function () {
  'use strict';
  const ROWS = 6, CELL = 50, RH = 60, GY = 470, DAMX = 430, STR = 15, MAXT = 5;
  const TOP = GY - ROWS * RH; // 110
  const ROUNDS = [
    { name: 'Geniş Göl', liquid: 'Su', d: 1.0, x0: 30, budget: 17, color: 'rgba(52,120,220,0.82)' },
    { name: 'Dar Kanal', liquid: 'Su', d: 1.0, x0: 345, budget: 17, color: 'rgba(52,120,220,0.82)' },
    { name: 'Tuz Gölü', liquid: 'Tuzlu su', d: 1.2, x0: 30, budget: 20, color: 'rgba(30,150,150,0.85)' },
  ];
  const INTRO = [
    'Köye elektrik lazım! Göl ile köy arasına bir <b>baraj duvarı</b> ör. Duvardaki boş karelere tıklayarak her sıraya blok koy. <b>Her blok 15 kPa</b> basınca dayanır. Sınırlı bloğun var, akıllıca dağıt! Hazırsan <b>Suyu Doldur</b>.',
    'Bu sefer duvarın arkasında sadece <b>dar bir kanal</b> var, su çok daha az! Sence duvarı inceltebilir miyiz? Dene ve gör. 🤔',
    'Şimdi <b>tuz gölü</b>! Tuzlu su normal sudan daha <b>yoğun</b> (1,2 g/cm³). Bu sefer 20 bloğun var.',
  ];
  const WIN = [
    'Baraj sağlam! 💡 Köyün ışıkları yandı.',
    'Gördün mü? Su miktarı çok azaldı ama <b>aynı derinlikte basınç aynı kaldı</b>. Sıvı basıncı kabın şekline ya da sıvının miktarına bağlı değil, <b>derinliğe</b> bağlı!',
    'Yoğun sıvı aynı derinlikte <b>daha çok basınç</b> yaptı. Sıvı basıncı derinlik ve sıvının yoğunluğu ile artar!',
  ];

  G.LEVELS.push({
    id: 'baraj',
    no: 3,
    title: 'Baraj Ustası',
    topic: 'Sıvı Basıncı',
    emoji: '🌊',
    tile: 'bricks',
    desc: 'Köye elektrik için suya dayanan bir baraj duvarı ör.',
    card: {
      title: 'Derinlik Ne Kadar Fazla?',
      text: 'Sıvı basıncı <b>derinlik arttıkça artar</b>; bu yüzden barajların tabanı kalın, üstü incedir.<br>Sıvının <b>yoğunluğu</b> artınca da basınç artar (tuzlu su &gt; su).<br>Sıvı basıncı kabın <b>şekline</b>, genişliğine ya da sıvının <b>miktarına bağlı değildir</b>.',
    },
    create() {
      const s = { r: 0, t: [0, 0, 0, 0, 0, 0], state: 'build', L: 0, fails: 0, leakRow: -1, leakT: 0, winT: 0, turb: 0, scores: [], hints: 0, lit: false };
      const used = () => s.t.reduce((a, b) => a + b, 0);
      const R = () => ROUNDS[s.r];
      const press = (row) => R().d * 10 * Math.max(0, s.L - (ROWS - 1 - row)); // kPa
      const ui = G.ui;
      ui.clear();
      const gA = ui.group('🧱 Baraj');
      ui.btn(gA, '💧 Suyu Doldur', fill, 'go big');
      ui.btn(gA, '🧹 Duvarı Sıfırla', () => {
        if (s.state !== 'build') return;
        s.t = [0, 0, 0, 0, 0, 0];
        refresh();
      });
      const gB = ui.group('ℹ️ Nasıl?');
      ui.span(gB, 'Duvardaki kareye tıkla → o sıra o kalınlığa gelir. Aynı kareye tekrar tıkla → bir blok azalır.', 'cnote');

      function refresh() {
        G.hudInfo(`🌊 Tur ${s.r + 1}/3: <b>${R().name}</b> (${R().liquid}) · 🧱 Blok: <b>${used()}/${R().budget}</b> · 💥 Sızıntı: <b>${s.fails}</b>`);
      }
      refresh();
      G.say(INTRO[0]);

      function fill() {
        if (s.state !== 'build') return;
        s.state = 'fill';
        s.L = 0;
      }
      function leak(row) {
        s.state = 'leak';
        s.leakRow = row;
        s.leakT = 0;
        s.fails++;
        G.sfx.fail();
        const p = press(row);
        s.hints++;
        if (s.hints === 1 || s.t[row] === 0)
          G.say(`Yukarıdan <b>${row + 1}. sıra</b> dayanamadı! Orada su basıncı <b>${G.fmt(p, 0)} kPa</b> oldu ama duvar sadece <b>${s.t[row] * STR} kPa</b>'ya dayanıyordu. Hangi sıralarda basınç daha büyük, fark ettin mi?`);
        else if (s.hints === 2)
          G.say('İpucu: Derine indikçe üstte daha çok su birikir, basınç artar. <b>Alt sıraları kalınlaştır</b>, üsttekilerden blok tasarruf et!');
        else
          G.say(`${row + 1}. sırada basınç ${G.fmt(p, 0)} kPa'ya ulaştı. O sıraya kaç blok gerekir? (Her blok 15 kPa)`);
        refresh();
      }

      return {
        onPointer(x, y) {
          if (s.state !== 'build') return;
          const col = Math.floor((x - DAMX) / CELL);
          const row = Math.floor((y - TOP) / RH);
          if (col < 0 || col >= MAXT || row < 0 || row >= ROWS) return;
          const nt = s.t[row] === col + 1 ? col : col + 1;
          if (used() - s.t[row] + nt > R().budget) {
            G.sfx.fail();
            G.say(`Blokların yetmiyor! Bu turda en fazla <b>${R().budget}</b> blok kullanabilirsin. Başka bir sıradan blok al.`);
            return;
          }
          s.t[row] = nt;
          G.beep(300 + nt * 80, 0.06, 'square', 0.04);
          refresh();
        },
        update(dt) {
          s.turb += dt * (s.state === 'win' ? 8 : 0.4);
          if (s.state === 'fill') {
            s.L = Math.min(ROWS, s.L + dt * 1.1);
            for (let row = ROWS - 1; row >= 0; row--) {
              if (press(row) > s.t[row] * STR + 1e-9) {
                leak(row);
                return;
              }
            }
            if (s.L >= ROWS) {
              s.state = 'win';
              s.lit = true;
              s.winT = 0;
              G.sfx.ok();
              const sc = Math.max(250, 1000 - 200 * s.fails);
              s.scores.push(sc);
              G.say(WIN[s.r]);
              G.later(() => {
                s.r++;
                if (s.r >= ROUNDS.length) {
                  const avg = s.scores.reduce((a, b) => a + b, 0) / s.scores.length;
                  G.finish(avg);
                  return;
                }
                s.state = 'build';
                s.L = 0;
                s.fails = 0;
                s.hints = 0;
                s.lit = false;
                G.say(INTRO[s.r]);
                refresh();
              }, 3600);
            }
          } else if (s.state === 'leak') {
            s.leakT += dt;
            const y = TOP + s.leakRow * RH + RH / 2;
            const x = DAMX + s.t[s.leakRow] * CELL;
            for (let i = 0; i < 4; i++)
              G.parts.push({ x, y: y + (Math.random() - 0.5) * 20, vx: 160 + Math.random() * 160, vy: -40 - Math.random() * 60, life: 1, max: 1, c: '#5dade2', s: 5, g: 420 });
            if (s.leakT > 2.2) {
              s.state = 'build';
              s.L = 0;
            }
          }
        },
        draw(c) {
          G.sky(c, '#6fb1ec', '#dff1ff');
          G.mountains(c, 300, '#9cc08a', 21, 40, 150);
          G.clouds(c, 30, 4, 8);
          const rd = R();
          // zemin
          for (let x = 0; x < G.W; x += 30) for (let y = GY, row = 0; y < G.H; y += 30, row++) G.tile(c, row === 0 ? 'grass' : 'dirt', x, y, 30);
          // dar kanal için kaya duvar
          if (rd.x0 > 40) for (let x = 0; x < rd.x0; x += 30) for (let y = TOP - 10; y < GY; y += 30) G.tile(c, 'rock', x, y, 30, Math.min(30, GY - y));
          // su
          if (s.L > 0) {
            const wy = GY - s.L * RH;
            c.fillStyle = rd.color;
            c.fillRect(rd.x0, wy, DAMX - rd.x0, GY - wy);
            c.fillStyle = 'rgba(255,255,255,0.35)';
            for (let x = rd.x0; x < DAMX; x += 24) c.fillRect(x + ((G.time * 20) % 24), wy, 12, 3);
          }
          // derinlik cetveli
          for (let i = 0; i <= ROWS; i++) {
            const y = TOP + i * RH;
            c.fillStyle = 'rgba(0,0,0,0.35)';
            c.fillRect(DAMX - 18, y - 1, 18, 2);
          }
          // baraj
          for (let row = 0; row < ROWS; row++) {
            const y = TOP + row * RH;
            for (let col = 0; col < MAXT; col++) {
              const x = DAMX + col * CELL;
              if (col < s.t[row]) {
                const broken = s.state === 'leak' && row === s.leakRow && col === s.t[row] - 1;
                if (!broken) G.tile(c, 'bricks', x, y, CELL, RH);
              } else if (s.state === 'build') {
                c.strokeStyle = 'rgba(255,255,255,0.55)';
                c.setLineDash([5, 5]);
                c.lineWidth = 2;
                c.strokeRect(x + 3, y + 3, CELL - 6, RH - 6);
                c.setLineDash([]);
              }
            }
            // basınç ve dayanım etiketleri
            const p = press(row);
            if (s.L > 0) G.text(c, `${G.fmt(p, 0)} kPa`, DAMX - 24, y + RH / 2 + 6, { size: 14, align: 'right', color: '#fff' });
            else G.text(c, `${row + 1} m`, DAMX - 24, y + RH - 6, { size: 12, align: 'right', color: '#234' , shadow: false});
            G.text(c, `🛡 ${s.t[row] * STR}`, DAMX + MAXT * CELL + 8, y + RH / 2 + 6, { size: 13, color: p > s.t[row] * STR ? '#ff8a8a' : '#fff' });
          }
          // köy ve türbin
          const vx = 740;
          for (let i = 0; i < 2; i++) {
            const hx = vx + 50 + i * 90;
            for (let yy = GY - 52; yy < GY; yy += 26) for (let xx = hx; xx < hx + 52; xx += 26) G.tile(c, 'planks', xx, yy, 26);
            c.fillStyle = '#7a2e1d';
            c.fillRect(hx - 6, GY - 64, 64, 12);
            c.fillStyle = s.lit ? '#ffe066' : '#333a44';
            c.fillRect(hx + 18, GY - 38, 16, 14);
            if (s.lit) {
              c.fillStyle = 'rgba(255,230,100,0.25)';
              c.fillRect(hx + 10, GY - 46, 32, 30);
            }
          }
          c.save();
          c.translate(vx + 6, GY - 60);
          c.rotate(s.turb);
          c.fillStyle = '#ecf0f1';
          for (let i = 0; i < 4; i++) {
            c.rotate(Math.PI / 2);
            c.fillRect(0, -4, 34, 8);
          }
          c.restore();
          c.fillStyle = '#7f8c8d';
          c.fillRect(vx + 2, GY - 60, 8, 60);
          // panel
          G.panel(c, 12, 12, 300, 80);
          G.text(c, `${rd.name} · ${rd.liquid}`, 24, 36, { size: 16, color: '#ffd84a' });
          G.text(c, `Yoğunluk: ${G.fmt(rd.d, 1)} g/cm³`, 24, 58, { size: 13 });
          G.text(c, `Kalan blok: ${rd.budget - used()}   ·   1 blok = 15 kPa`, 24, 80, { size: 13 });
        },
      };
    },
  });
})();

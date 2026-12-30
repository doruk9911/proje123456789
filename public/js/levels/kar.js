/* Bölüm 1 – Karlı Geçit: Katı basıncı (aynı kuvvet, geniş yüzey → az basınç) */
(function () {
  'use strict';
  const SHOES = [
    { name: 'Spor Ayakkabı', area: 300, w: 4, col: '#e04545' },
    { name: 'Kalın Bot', area: 400, w: 5, col: '#5a3a1a' },
    { name: 'Tahta Pabuç', area: 800, w: 8, col: '#b07f45' },
    { name: 'Kar Raketi', area: 1600, w: 13, col: '#4a6fa5' },
  ];
  const HERO = 400; // N
  const CRATE = 100; // N
  const LIMIT = 0.5; // N/cm² – karın dayanabileceği basınç
  const NEED = 8;
  const GY = 400; // zemin yüzeyi
  const T = 26; // blok boyu
  const SX0 = 260, SX1 = 780, CAMP = 860, HOME = 150;

  G.LEVELS.push({
    id: 'kar',
    no: 1,
    title: 'Karlı Geçit',
    topic: 'Katı Basıncı',
    emoji: '❄️',
    tile: 'snow',
    desc: 'Erzak sandıklarını karda batmadan dağ kampına taşı.',
    card: {
      title: 'Kar Raketinin Sırrı',
      text: 'Aynı ağırlık daha <b>geniş bir yüzeye</b> yayılınca basınç <b>azalır</b>. Yük (kuvvet) artınca basınç <b>artar</b>.<br><b>Basınç = Kuvvet ÷ Yüzey alanı</b> (P = F / A)<br>Kar ayakkabıları, tankların paletleri, ağır kamyonların çok sayıda tekerleği ve sırt çantalarının geniş askıları bu yüzden vardır.',
    },
    create() {
      const s = {
        x: HOME, shoe: 0, crates: 2, delivered: 0, trips: 0, sinks: 0,
        sink: 0, phase: 0, state: 'play', stuckT: 0, prints: [], lastPrint: 0, fade: 0, hints: 0,
      };
      const color = (G.player && G.player.color) || '#3aa0ff';
      const ui = G.ui;
      ui.clear();
      const gS = ui.group('👟 Ayakkabı');
      const shoeBtns = SHOES.map((sh, i) =>
        ui.btn(gS, `${sh.name}<small>${sh.area} cm²</small>`, () => {
          if (!atHome()) return locked();
          s.shoe = i;
          refresh();
        }, 'small')
      );
      const gC = ui.group('📦 Sırtındaki sandık');
      ui.btn(gC, '−', () => { if (!atHome()) return locked(); s.crates = Math.max(0, s.crates - 1); refresh(); }, 'sq');
      const cLab = ui.span(gC, '2');
      ui.btn(gC, '+', () => { if (!atHome()) return locked(); s.crates = Math.min(NEED - s.delivered, s.crates + 1); refresh(); }, 'sq');
      const gM = ui.group('🕹️ Yürü (← → tuşları da olur)');
      ui.hold(gM, '◀ Geri', 'ArrowLeft');
      ui.hold(gM, 'İlerle ▶', 'ArrowRight', 'go');

      const atHome = () => s.x < SX0 - 12;
      function locked() {
        G.sfx.fail();
        G.say('Karın üstündeyken yükünü ya da ayakkabını değiştiremezsin. Önce köye dön!');
      }
      function refresh() {
        shoeBtns.forEach((b, i) => b.classList.toggle('sel', i === s.shoe));
        cLab.textContent = s.crates;
        G.hudInfo(`📦 Kampta: <b>${s.delivered}/${NEED}</b> · 🚶 Sefer: <b>${s.trips}</b> · 🕳️ Saplanma: <b>${s.sinks}</b>`);
      }
      const force = () => HERO + s.crates * CRATE;
      const pressure = () => force() / SHOES[s.shoe].area;
      refresh();
      G.say('Dağ kampının <b>8 sandık</b> erzağa ihtiyacı var! Ayakkabını ve sırtına alacağın sandık sayısını seç, sonra karın üstünden kampa yürü. <b>Ne kadar az seferde</b> bitirirsen o kadar çok puan! Ama dikkat: batarsan saplanırsın.');

      function stuckHint() {
        s.hints++;
        const msg = [
          'Saplandın! 😵 Ayak izlerinin derinliğine baktın mı? Basınçmetre kırmızı çizgiyi geçince kar seni taşıyamıyor.',
          'İpucu: Ya sırtındaki yükü azalt ya da kara değen yüzeyi büyüt. İkisi de basıncı düşürür!',
          'Aynı yük, daha geniş bir alana yayılırsa kara daha az basınç yapar. Ayakkabılardan hangisinin yüzeyi en büyük?',
        ];
        G.say(msg[Math.min(s.hints - 1, msg.length - 1)]);
      }

      function arrive() {
        if (s.crates === 0) {
          G.say('Kampa eli boş geldin 🙂 Sandık taşımadan erzak teslim edemezsin. Köye dönüp yük al!');
        } else {
          s.delivered += s.crates;
          s.trips++;
          G.sfx.ok();
          G.burst(CAMP + 30, GY - 60, 24, ['#ffd84a', '#ffffff', '#7fd0ff'], { speed: 160 });
        }
        if (s.delivered >= NEED) {
          s.state = 'done';
          const score = Math.max(150, Math.min(1000, 1000 - 150 * Math.max(0, s.trips - 2) - 120 * s.sinks));
          G.say(`Harika! Bütün erzak <b>${s.trips}</b> seferde kampa ulaştı. 🎉`);
          refresh();
          G.later(() => G.finish(score), 1800);
          return;
        }
        if (s.crates > 0) {
          G.say(`${s.delivered} sandık kampta! ${NEED - s.delivered} sandık kaldı. Kar raketi ile ${s.trips === 1 && s.crates < 4 ? 'tek seferde daha fazla taşıyabilir misin?' : 'devam!'}`);
        }
        s.crates = Math.min(s.crates, NEED - s.delivered);
        s.x = HOME;
        s.sink = 0;
        s.fade = 0.6;
        s.prints = [];
        refresh();
      }

      return {
        update(dt) {
          if (s.fade > 0) s.fade -= dt;
          if (s.state === 'stuck') {
            s.stuckT += dt;
            if (s.stuckT > 2.3) {
              s.state = 'play';
              s.x = HOME;
              s.sink = 0;
              s.fade = 0.6;
              s.prints = [];
              refresh();
            }
            return;
          }
          if (s.state !== 'play') return;
          const dir = (G.down('ArrowRight', 'KeyD') ? 1 : 0) - (G.down('ArrowLeft', 'KeyA') ? 1 : 0);
          const speed = 140 * (1 - Math.min(0.8, s.sink / 50));
          if (dir) {
            s.x += dir * speed * dt;
            s.phase += dt * 11;
          } else s.phase = 0;
          s.x = Math.max(50, Math.min(CAMP, s.x));
          const onSnow = s.x > SX0 && s.x < SX1;
          if (onSnow) {
            const r = pressure() / LIMIT;
            if (r <= 1) {
              s.sink += (r * 14 - s.sink) * Math.min(1, dt * 6);
            } else {
              s.sink += (8 + (r - 1) * 32) * dt;
              if (s.sink >= 50) {
                s.sink = 50;
                s.state = 'stuck';
                s.stuckT = 0;
                s.sinks++;
                G.sfx.fail();
                G.burst(s.x, GY, 20, ['#ffffff', '#dfeaf7'], { speed: 120 });
                stuckHint();
                refresh();
              }
            }
            if (dir && Math.abs(s.x - s.lastPrint) > 22) {
              s.prints.push({ x: s.x, d: Math.min(50, s.sink), w: SHOES[s.shoe].w * 3 + 8 });
              s.lastPrint = s.x;
              G.sfx.step();
              if (s.prints.length > 40) s.prints.shift();
            }
          } else {
            s.sink = Math.max(0, s.sink - dt * 90);
          }
          if (s.x >= CAMP) arrive();
        },

        draw(c) {
          G.sky(c, '#7fb8f0', '#e3f1ff');
          G.mountains(c, 330, '#c9d7ea', 3, 40, 170);
          G.mountains(c, 360, '#aebdd3', 11, 30, 120);
          G.clouds(c, 40, 4, 10);
          // zemin
          for (let x = 0; x < G.W; x += T) {
            const snowZone = x >= SX0 && x < SX1;
            for (let y = GY, row = 0; y < G.H; y += T, row++) {
              let name = 'dirt';
              if (snowZone) name = row < 2 ? 'snow' : row === 2 ? 'snowdirt' : 'dirt';
              else if (row === 0) name = 'grass';
              G.tile(c, name, x, y, T);
            }
          }
          // ayak izleri (kardaki çukurlar)
          for (const p of s.prints) {
            c.fillStyle = '#a9bcd6';
            c.fillRect(p.x - p.w / 2, GY, p.w, p.d);
            c.fillStyle = '#8fa5c4';
            c.fillRect(p.x - p.w / 2, GY + p.d - 3, p.w, 3);
          }
          // köy evi
          for (let yy = GY - 78; yy < GY; yy += T) for (let xx = 30; xx < 134; xx += T) G.tile(c, 'planks', xx, yy, T);
          c.fillStyle = '#7a2e1d';
          for (let i = 0; i < 4; i++) c.fillRect(22 + i * 10, GY - 92 - i * 12, 120 - i * 20, 14);
          c.fillStyle = '#4a2c12';
          c.fillRect(70, GY - 46, 22, 46);
          c.fillStyle = '#ffe58a';
          c.fillRect(40, GY - 64, 18, 16);
          c.fillRect(106, GY - 64, 18, 16);
          // köydeki sandıklar
          const waiting = Math.max(0, NEED - s.delivered - s.crates);
          for (let i = 0; i < waiting; i++) G.tile(c, 'crate', 196 + (i % 3) * 20, GY - 20 - Math.floor(i / 3) * 20, 20);
          // kamp
          c.fillStyle = '#d35400';
          c.beginPath();
          c.moveTo(880, GY);
          c.lineTo(918, GY - 70);
          c.lineTo(956, GY);
          c.fill();
          c.fillStyle = '#5a2a00';
          c.beginPath();
          c.moveTo(906, GY);
          c.lineTo(918, GY - 30);
          c.lineTo(930, GY);
          c.fill();
          c.fillStyle = '#555';
          c.fillRect(840, GY - 110, 4, 110);
          c.fillStyle = '#e74c3c';
          c.fillRect(844, GY - 110 + Math.sin(G.time * 4) * 2, 30, 18);
          G.text(c, 'KAMP', 900, GY - 84, { size: 14, align: 'center' });
          for (let i = 0; i < s.delivered; i++) G.tile(c, 'crate', 800 + (i % 4) * 18, GY - 18 - Math.floor(i / 4) * 18, 18);
          G.text(c, 'KÖY', 82, GY - 118, { size: 14, align: 'center' });
          // kahraman
          const sh = SHOES[s.shoe];
          G.drawHero(c, s.x, GY + s.sink, { u: 3, color, phase: s.phase, shoeW: sh.w, shoeCol: sh.col, load: s.crates });
          if (s.sink > 1) {
            c.fillStyle = 'rgba(240,246,255,0.92)';
            c.fillRect(s.x - 30, GY, 60, s.sink);
          }
          if (s.state === 'stuck') {
            G.text(c, 'SAPLANDIN!', s.x, GY - 150, { size: 26, align: 'center', color: '#ff6b6b' });
          }
          // Basınçmetre
          const p = pressure();
          const ratio = p / LIMIT;
          G.panel(c, 12, 12, 330, 132);
          G.text(c, 'BASINÇMETRE', 24, 36, { size: 15, color: '#ffd84a' });
          G.text(c, `Ağırlık (kuvvet): ${force()} N`, 24, 58, { size: 14 });
          G.text(c, `Yere değen yüzey: ${sh.area} cm²`, 24, 77, { size: 14 });
          G.text(c, `Basınç: ${G.fmt(p)} N/cm²`, 24, 97, { size: 14, color: ratio > 1 ? '#ff8a8a' : '#8dff9a' });
          G.bar(c, 24, 106, 300, 14, ratio / 2, ratio > 1 ? '#e74c3c' : '#2ecc71');
          c.fillStyle = '#fff';
          c.fillRect(24 + 150 - 1, 102, 3, 22);
          G.text(c, '▲ kar dayanımı (0,50)', 164, 137, { size: 11, color: '#ddd', bold: false });
          if (s.fade > 0) {
            c.fillStyle = `rgba(0,0,0,${Math.min(1, s.fade / 0.6)})`;
            c.fillRect(0, 0, G.W, G.H);
          }
        },
      };
    },
  });
})();

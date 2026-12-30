/* DNA 3 – Değişim Serası: Modifikasyon (çevre etkisi, kalıtsal değil) ve mutasyon (DNA değişir, kalıtsal) */
(function () {
  'use strict';
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`;
  const BLUE = [58, 111, 224], PINK = [255, 127, 176];

  function drawPot(c, x, y) {
    c.fillStyle = '#a0522d';
    c.fillRect(x - 40, y - 46, 80, 46);
    c.fillStyle = '#8b4513';
    c.fillRect(x - 46, y - 54, 92, 12);
  }
  function drawPlant(c, x, y, grow, color, o = {}) {
    if (grow <= 0) return;
    const h = 130 * grow;
    const wilt = o.wilt || 0;
    c.fillStyle = wilt ? '#7a6a3a' : '#2f8f3a';
    c.fillRect(x - 3 + wilt * 20, y - 54 - h, 6, h);
    c.fillStyle = wilt ? '#8a7a4a' : '#3fae4a';
    if (grow > 0.4) {
      c.fillRect(x - 30, y - 54 - h * 0.35, 27, 10);
      c.fillRect(x + 3, y - 54 - h * 0.55, 27, 10);
    }
    if (grow >= 1) {
      const cx = x + wilt * 30, cy = y - 54 - h + wilt * 40;
      const r = G.rng(o.seed || 3);
      for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2, d = r() * 30;
        c.fillStyle = wilt ? '#6d5a3a' : color;
        c.fillRect(cx + Math.cos(a) * d - 7, cy + Math.sin(a) * d * 0.8 - 7, 14, 14);
        c.fillStyle = 'rgba(255,255,255,0.25)';
        c.fillRect(cx + Math.cos(a) * d - 3, cy + Math.sin(a) * d * 0.8 - 3, 4, 4);
      }
    }
  }
  function drawStrip(c, x, y, seq, muts, gene, label, k = 1) {
    const w = 26 * k;
    G.text(c, label, x, y - 8, { size: 12, color: '#ffd84a' });
    seq.forEach((b, i) => {
      c.fillStyle = G.DNA.COL[b];
      c.fillRect(x + i * w, y, w - 3, w);
      if (gene && i >= gene[0] && i <= gene[1]) {
        c.strokeStyle = '#ffd84a';
        c.lineWidth = 2;
        c.strokeRect(x + i * w - 1, y - 1, w - 1, w + 2);
      }
      if (muts && muts.has(i)) {
        c.strokeStyle = '#ff2d2d';
        c.lineWidth = 3;
        c.strokeRect(x + i * w + 1, y + 1, w - 5, w - 2);
      }
      G.text(c, b, x + i * w + (w - 3) / 2, y + w * 0.72, { size: Math.round(14 * k), align: 'center', shadow: false, color: '#fff' });
    });
    if (gene) G.text(c, 'renk geni', x + ((gene[0] + gene[1] + 1) / 2) * w, y + w + 14, { size: 11, align: 'center', bold: false, color: '#ffd84a' });
  }
  function drawHimalaya(c, x, y, k, patch) {
    const R = (px, py, w, h, col) => { c.fillStyle = col; c.fillRect(x + px * k, y + py * k, w * k, h * k); };
    const W = '#f6f3ec', D = '#3b302b';
    R(-26, -30, 46, 28, W);
    R(-22, -4, 10, 4, D); R(8, -4, 10, 4, D);
    R(14, -46, 24, 22, W);
    R(16, -70, 7, 26, D); R(27, -70, 7, 26, D);
    R(30, -40, 4, 4, '#d6336c');
    R(34, -34, 5, 6, D);
    R(-32, -26, 8, 8, D);
    if (patch) R(-14, -30, 22, 10, patch);
  }

  G.LEVELS.push({
    id: 'degisim',
    unit: 'dna',
    no: 3,
    title: 'Değişim Serası',
    topic: 'Mutasyon ve Modifikasyon',
    emoji: '🌸',
    tile: 'leaves',
    desc: 'Toprağı, sıcaklığı ve ışınları değiştir. Hangi değişiklik yavruya geçer?',
    card: {
      title: 'Mutasyon ve Modifikasyon',
      text: '<b>Modifikasyon</b>: Çevrenin (sıcaklık, ışık, toprak pH\'ı, beslenme) etkisiyle canlıda görülen değişikliktir. <b>DNA değişmez</b>, bu yüzden <b>yavruya geçmez</b>. Örnekler: ortancanın asitli toprakta mavi açması, Himalaya tavşanının soğuk bölgede siyah tüy çıkarması, güneşte bronzlaşma, spor yapanın kaslarının gelişmesi.<br><b>Mutasyon</b>: DNA\'da oluşan kalıcı değişikliktir. Radyasyon, X ışını, UV ışınları ve bazı kimyasallar mutasyona yol açabilir. <b>Üreme hücrelerinde</b> olursa <b>yavruya geçer</b>. Mutasyonların çoğu zararlıdır (ör. bazı hastalıklar), azı faydalı olabilir.',
    },
    create() {
      const rnd = () => 'ATGC'[Math.floor(Math.random() * 4)];
      const seq0 = Array.from({ length: 12 }, rnd);
      const s = {
        task: 0, t: 0, pH: 7.5, cv: 1, blueT: 0, seed1: 0, done: false, kills: 0,
        ice: { x: 170, y: 430, drag: false, on: false }, fur: 0, baby: false,
        lab: null, seed2: 0,
      };
      G.dbg = s; // test/hata ayıklama için
      function newLab() {
        s.lab = { seq: Array.from({ length: 16 }, rnd), muts: new Set(), hp: 100, white: false, dead: 0, acc: 0, flash: 0 };
      }
      newLab();
      const ui = G.ui;
      function controls() {
        ui.clear();
        if (s.task <= 1) {
          const g = ui.group('🧪 Toprağı değiştir (← → tuşları da olur)');
          ui.hold(g, '🍋 Asit ekle', 'ArrowLeft');
          ui.hold(g, 'Kireç ekle 🥚', 'ArrowRight');
          const g2 = ui.group('🌱 Tohum');
          s.seedBtn = ui.btn(g2, '🌱 Tohumunu NORMAL toprağa ek', () => {
            if (s.task === 1 && !s.seed1) { s.seed1 = 0.001; G.sfx.click(); }
          }, 'go');
          s.seedBtn.disabled = s.task !== 1;
        } else if (s.task === 2) {
          const g = ui.group('🧊 Buz kesesini fareyle sürükle');
          ui.span(g, 'Buz kesesini tavşanın tıraşlı sırtına bırak.', 'cnote');
        } else {
          const g = ui.group('☢️ Radyasyon lambası');
          ui.hold(g, '☢️ Işınla (basılı tut)', 'KeyR', 'big');
          const g2 = ui.group('🌱 Tohum');
          s.seedBtn = ui.btn(g2, '🌱 Tohumunu ek', () => {
            if (s.lab.white && !s.seed2) { s.seed2 = 0.001; G.sfx.click(); }
          }, 'go');
          s.seedBtn.disabled = true;
        }
      }
      function refresh() {
        G.hudInfo(`🎯 Deney ${s.task + 1}/4 · ⏱️ ${Math.floor(s.t)} sn${s.kills ? ` · 🥀 ${s.kills}` : ''}`);
      }
      function next(msg, delay = 5200) {
        G.sfx.ok();
        G.say(msg);
        s.done = true;
        G.later(() => {
          s.task++;
          s.done = false;
          if (s.task >= 4) {
            G.finish(Math.max(250, 1000 - Math.max(0, s.t - 70) * 4 - s.kills * 150));
            return;
          }
          controls();
          G.say([
            '',
            'Şimdi <b>mavi ortancanın tohumunu</b> al ve <b>normal toprağa</b> ek. Yavru bitki ne renk açacak? 🌱',
            'Bu bir <b>Himalaya tavşanı</b>. 🐇 Normalde beyaz, sadece soğuk uçları (kulak, burun, ayak) siyah. Sırtındaki tüyleri tıraşladık. <b>Buz kesesini</b> tıraşlı yere koy ve tüylerin nasıl çıkacağını izle!',
            'Son deney: <b>radyasyon lambası</b> ☢️. Kırmızı çiçekli bitkiyi ışınla ve <b>DNA şeridini</b> izle. Ama dikkat: fazla ışın bitkiye zarar verir!',
          ][s.task]);
          refresh();
        }, delay);
      }
      controls();
      G.say('Değişim Serası\'na hoş geldin! 🌸 Bu ortanca <b>pembe</b> açıyor. Toprağa <b>asit</b> ya da <b>kireç</b> ekleyerek pH değerini değiştir. Çiçeği <b>maviye</b> çevirebilir misin?');
      refresh();

      return {
        onPointer(x, y) {
          if (s.task !== 2 || s.done) return;
          const I = s.ice;
          if (!I.on && Math.abs(x - I.x) < 45 && Math.abs(y - I.y) < 35) I.drag = true;
        },
        onPointerMove(x, y) {
          if (s.ice.drag) { s.ice.x = x; s.ice.y = y; }
        },
        onPointerUp() {
          const I = s.ice;
          if (!I.drag) return;
          I.drag = false;
          // tıraşlı bölge: tavşan (480,430), k=2.6 → yama merkezi
          const PX = 480 + (-3) * 2.6, PY = 430 + (-25) * 2.6;
          if (Math.abs(I.x - PX) < 60 && Math.abs(I.y - PY) < 45) {
            I.on = true; I.x = PX; I.y = PY - 10;
            G.sfx.coin();
            G.say('Buz kesesi yerinde! 🧊 Tıraşlı bölge soğudu. Tüylerin uzamasını bekle...');
          } else { I.x = 170; I.y = 430; }
        },
        update(dt) {
          if (!s.done) s.t += dt;
          if (Math.floor(s.t * 2) !== s.tk) { s.tk = Math.floor(s.t * 2); refresh(); }
          if (s.task <= 1) {
            if (G.down('ArrowLeft')) s.pH = Math.max(4, s.pH - 1.3 * dt);
            if (G.down('ArrowRight')) s.pH = Math.min(9, s.pH + 1.3 * dt);
            const tv = Math.max(0, Math.min(1, (s.pH - 5.5) / 1.5));
            s.cv += Math.sign(tv - s.cv) * Math.min(Math.abs(tv - s.cv), 0.45 * dt);
            if (s.task === 0 && !s.done) {
              s.blueT = s.cv < 0.04 ? s.blueT + dt : 0;
              if (s.blueT > 0.6) next('Ortanca <b>mavi</b> açtı! 💙 Asitli toprakta ortancanın rengi değişti. Peki bu değişiklik çiçeğin <b>DNA</b>\'sını değiştirdi mi? DNA şeridine bak...', 4200);
            }
            if (s.task === 1 && s.seed1 > 0 && s.seed1 < 1) {
              s.seed1 = Math.min(1, s.seed1 + dt / 3);
              if (s.seed1 >= 1 && !s.done) next('Yavru bitki <b>pembe</b> açtı! 🌸 Çünkü anne bitkinin <b>DNA\'sı hiç değişmemişti</b>; mavilik sadece topraktan geliyordu. Çevrenin yaptığı, DNA\'yı değiştirmeyen bu değişikliğe <b>modifikasyon</b> denir. Modifikasyon <b>yavruya geçmez</b>.', 6500);
            }
          } else if (s.task === 2) {
            if (s.ice.on && s.fur < 1) {
              s.fur = Math.min(1, s.fur + dt / 4);
              if (s.fur >= 1 && !s.done) {
                s.ice.on = false; s.ice.x = 170; s.ice.y = 430;
                G.later(() => { s.baby = true; G.sfx.pop(); }, 1800);
                next('Soğuk bölgede tüyler <b>siyah</b> çıktı! 🖤 Himalaya tavşanında soğuk, tüy rengini değiştirir. Ama bak: yavrusu yine <b>normal desenli</b> doğdu. DNA değişmedi, bu da bir <b>modifikasyon</b>.', 7000);
              }
            }
          } else if (s.task === 3) {
            const L = s.lab;
            L.flash = Math.max(0, L.flash - dt);
            if (L.dead) {
              L.dead += dt;
              if (L.dead > 2.2) { newLab(); G.say('Yeni bir bitki getirdik 🌱 Bu sefer daha <b>az</b> ışınla dene.'); }
            } else if (G.down('KeyR') && !L.white && !s.done) {
              L.acc += dt;
              if (L.acc > 0.42) {
                L.acc = 0;
                const i = Math.floor(Math.random() * 16);
                const old = L.seq[i];
                let nb = rnd();
                while (nb === old) nb = rnd();
                L.seq[i] = nb;
                L.muts.add(i);
                L.flash = 0.3;
                L.hp -= 14;
                G.sfx.crack();
                if (L.hp <= 0) {
                  L.dead = 0.001;
                  s.kills++;
                  G.sfx.fail();
                  G.say('Bitki <b>öldü</b> 🥀 Çok fazla mutasyon oldu. Mutasyonların <b>çoğu zararlıdır</b>!');
                } else if (i >= 5 && i <= 10) {
                  L.white = true;
                  s.seedBtn.disabled = false;
                  G.sfx.ok();
                  G.say('Çiçek <b>beyaz</b> açtı! 🤍 Radyasyon <b>renk geninde</b> bir bazı değiştirdi (kırmızı çerçeveye bak). DNA\'daki bu kalıcı değişikliğe <b>mutasyon</b> denir. Şimdi tohumunu ek: yavru ne renk olacak?');
                } else {
                  G.say('DNA\'da bir baz değişti ⚡ ama bu bölge renk geni değil, çiçek hâlâ kırmızı. Bitkinin sağlığı da azaldı...');
                }
              }
            }
            if (s.seed2 > 0 && s.seed2 < 1) {
              s.seed2 = Math.min(1, s.seed2 + dt / 3);
              if (s.seed2 >= 1 && !s.done) next('Yavru da <b>beyaz</b> açtı! 🤍 Çünkü değişiklik <b>DNA\'da</b> oldu ve tohum o DNA\'yı taşıdı. <b>Mutasyonlar kalıtsaldır</b> (üreme hücresine geçerse), modifikasyonlar değildir.', 6500);
            }
          }
        },
        draw(c) {
          const lab = s.task === 3;
          if (lab) {
            c.fillStyle = '#1d2433';
            c.fillRect(0, 0, G.W, G.H);
            for (let x = 0; x < G.W; x += 40) G.tile(c, 'stone', x, 420, 40);
            for (let x = 0; x < G.W; x += 40) G.tile(c, 'stone', x, 460, 40, 80);
          } else {
            G.sky(c, s.task === 2 ? '#bfe6ff' : '#a8e6a1', '#f2fff0');
            // sera camı
            c.strokeStyle = 'rgba(255,255,255,0.5)';
            c.lineWidth = 3;
            for (let x = 0; x < G.W; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 420); c.stroke(); }
            for (let x = 0; x < G.W; x += 30) G.tile(c, 'planks', x, 420, 30);
            for (let x = 0; x < G.W; x += 30) for (let y = 450; y < G.H; y += 30) G.tile(c, 'dirt', x, y, 30);
          }
          if (s.task <= 1) {
            // pH ölçer
            G.panel(c, 12, 12, 300, 80);
            G.text(c, `Toprak pH: ${G.fmt(s.pH, 1)}`, 24, 38, { size: 16, color: '#ffd84a' });
            const g = c.createLinearGradient(24, 0, 300, 0);
            g.addColorStop(0, '#e74c3c'); g.addColorStop(0.5, '#2ecc71'); g.addColorStop(1, '#8e44ad');
            c.fillStyle = g; c.fillRect(24, 50, 276, 14);
            c.fillStyle = '#fff'; c.fillRect(24 + ((s.pH - 4) / 5) * 276 - 2, 46, 4, 22);
            G.text(c, 'asitli', 24, 84, { size: 11, bold: false }); G.text(c, 'bazik (kireçli)', 300, 84, { size: 11, align: 'right', bold: false });
            // anne bitki
            c.fillStyle = mix([120, 80, 50], [150, 110, 70], (s.pH - 4) / 5);
            c.fillRect(160, 380, 220, 40);
            drawPlant(c, 270, 420 + 14, 1, mix(BLUE, PINK, s.cv), { seed: 5 });
            G.text(c, 'Anne ortanca', 270, 400 + 36, { size: 13, align: 'center' });
            drawStrip(c, 120, 470, seq0, null, [4, 8], 'Anne bitkinin DNA\'sı');
            // yavru saksı
            if (s.task === 1 || s.seed1) {
              drawPot(c, 700, 420);
              drawPlant(c, 700, 420, s.seed1, mix(BLUE, PINK, 1), { seed: 9 });
              G.text(c, 'Normal toprak (pH 7,5)', 700, 440, { size: 13, align: 'center' });
              if (s.seed1 >= 1) drawStrip(c, 560, 470, seq0, null, [4, 8], 'Yavru bitkinin DNA\'sı (AYNI!)');
            }
          } else if (s.task === 2) {
            const PX = 480, PY = 430;
            const patch = s.fur > 0 ? mix([246, 167, 184], [59, 48, 43], s.fur) : '#f6a7b8';
            drawHimalaya(c, PX, PY, 2.6, patch);
            G.panel(c, 640, 20, 300, 76);
            G.text(c, `🌡️ Sırttaki deri: ${s.ice.on ? 8 : 33}°C`, 656, 48, { size: 16, color: s.ice.on ? '#9fd8ef' : '#ffb38a' });
            G.text(c, `Tüy uzaması: %${Math.round(s.fur * 100)}`, 656, 76, { size: 13 });
            G.text(c, 'Kulak, burun, ayak, kuyruk: vücudun en soğuk yerleri', 480, 470, { size: 13, align: 'center', bold: false });
            if (s.baby) {
              drawHimalaya(c, 770, 420, 1.2, null);
              G.text(c, 'Yavrusu', 770, 440, { size: 13, align: 'center', color: '#fff' });
            }
            // buz kesesi
            const I = s.ice;
            c.fillStyle = '#9fd8ef';
            c.fillRect(I.x - 38, I.y - 24, 76, 48);
            G.tile(c, 'ice', I.x - 34, I.y - 20, 68, 40);
            G.text(c, '🧊', I.x, I.y + 8, { size: 20, align: 'center' });
            if (!I.on && !s.fur) G.text(c, 'sürükle', I.x, I.y + 42, { size: 12, align: 'center', color: '#fff' });
          } else {
            const L = s.lab;
            // lamba
            const on = G.down('KeyR') && !L.dead && !L.white;
            c.fillStyle = '#555'; c.fillRect(250, 0, 8, 60); c.fillStyle = '#777'; c.fillRect(200, 60, 108, 30);
            c.fillStyle = on ? '#c77dff' : '#4a3a5a'; c.fillRect(214, 90, 80, 10);
            if (on) {
              c.fillStyle = 'rgba(199,125,255,0.25)';
              c.beginPath(); c.moveTo(214, 100); c.lineTo(294, 100); c.lineTo(350, 400); c.lineTo(160, 400); c.closePath(); c.fill();
            }
            drawPot(c, 254, 420);
            drawPlant(c, 254, 420, 1, L.white ? '#f8f8f8' : '#e74c3c', { seed: 11, wilt: L.dead ? 1 : 0 });
            G.panel(c, 380, 30, 260, 60);
            G.text(c, 'Bitki sağlığı', 394, 54, { size: 13 });
            G.bar(c, 394, 62, 230, 14, L.hp / 100, L.hp > 50 ? '#2ecc71' : '#e74c3c');
            if (L.flash) { c.fillStyle = `rgba(255,255,255,${L.flash})`; c.fillRect(0, 0, G.W, G.H); }
            drawStrip(c, 40, 470, L.seq, L.muts, [5, 10], 'Bitkinin DNA\'sı (kırmızı çerçeve = mutasyon)', 1);
            if (s.seed2) {
              drawPot(c, 760, 420);
              drawPlant(c, 760, 420, s.seed2, '#f8f8f8', { seed: 13 });
              G.text(c, 'Yavru', 760, 445, { size: 13, align: 'center' });
              if (s.seed2 >= 1) drawStrip(c, 500, 470, L.seq, L.muts, [5, 10], 'Yavrunun DNA\'sı (aynı mutasyon!)', 1);
            }
          }
        },
      };
    },
  });
})();

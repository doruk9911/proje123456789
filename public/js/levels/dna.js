/* DNA 1 – DNA Fermuarı: Nükleotitler, baz eşleşmesi (A–T, G–C), DNA eşlenmesi */
(function () {
  'use strict';
  const COL = { A: '#e74c3c', T: '#f1c40f', G: '#2ecc71', C: '#3aa0ff' };
  const NAME = { A: 'Adenin', T: 'Timin', G: 'Guanin', C: 'Sitozin' };
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const SHAPE = {
    A: [[-13, 0], [13, 0], [13, 42], [8, 42], [0, 52], [-8, 42], [-13, 42]],
    T: [[-13, 0], [13, 0], [13, 42], [8, 42], [0, 32], [-8, 42], [-13, 42]],
    G: [[-13, 0], [13, 0], [13, 42], [10, 42], [10, 52], [4, 52], [4, 42], [-4, 42], [-4, 52], [-10, 52], [-10, 42], [-13, 42]],
    C: [[-13, 0], [13, 0], [13, 42], [10, 42], [10, 32], [4, 32], [4, 42], [-4, 42], [-4, 32], [-10, 32], [-10, 42], [-13, 42]],
  };
  /* (x,y): şeker-fosfat omurgasına bağlandığı nokta; dir +1 aşağı, -1 yukarı uzanır */
  function drawBase(c, x, y, b, dir, k = 1, alpha = 1) {
    c.save();
    c.globalAlpha = alpha;
    c.beginPath();
    SHAPE[b].forEach(([u, v], i) => (i ? c.lineTo(x + u * k, y + dir * v * k) : c.moveTo(x + u * k, y + dir * v * k)));
    c.closePath();
    c.fillStyle = COL[b];
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.55)';
    c.lineWidth = 2;
    c.stroke();
    c.restore();
    if (k >= 0.7) G.text(c, b, x, y + dir * 24 * k + 6 * k, { size: Math.round(16 * k), align: 'center', color: '#fff' });
  }
  function drawBackbone(c, x, y, k = 1) {
    c.fillStyle = '#9aa3ad';
    c.fillRect(x - 11 * k, y - 11 * k, 22 * k, 22 * k); // şeker
    c.fillStyle = '#ff9f43';
    c.fillRect(x + 13 * k, y - 5 * k, 10 * k, 10 * k); // fosfat
  }
  G.DNA = { COL, NAME, PAIR, drawBase, drawBackbone };

  const FX = 520; // fermuarın açıldığı yer
  const BX = 470; // yeni bazın takıldığı yer
  const SP = 60;
  const TY = 170; // kalıp zincir omurgası
  const D = 84; // iki omurga arası
  const ROUNDS = [
    { n: 10, v: 36 },
    { n: 16, v: 56 },
    { n: 22, v: 78 },
  ];

  G.LEVELS.push({
    id: 'dna',
    unit: 'dna',
    no: 1,
    title: 'DNA Fermuarı',
    topic: 'DNA ve Eşlenme',
    emoji: '🧬',
    tile: 'ice',
    desc: 'Açılan DNA fermuarına doğru parçaları tak, hücre bölünmeden DNA\'yı kopyala.',
    card: {
      title: 'DNA ve Eşlenme',
      text: '<b>DNA</b> hücrenin çekirdeğinde bulunur, canlının bütün özelliklerinin "tarifini" taşır.<br>DNA, <b>nükleotit</b> denen birimlerden oluşur. Bir nükleotit = <b>fosfat + şeker + organik baz</b>. 4 baz vardır: <b>Adenin, Timin, Guanin, Sitozin</b>.<br>DNA iki zincirli, sarmal bir merdivendir: <b>A hep T ile, G hep C ile</b> eşleşir. Bu yüzden A sayısı = T sayısı, G sayısı = C sayısıdır.<br><b>Eşlenme</b>: Hücre bölünmeden önce DNA fermuar gibi açılır, her eski zincirin karşısına yeni nükleotitler dizilir ve <b>iki özdeş DNA</b> oluşur.<br>Sıralama: nükleotit → <b>gen</b> (DNA\'nın bir özelliği belirleyen parçası) → DNA → <b>kromozom</b> → çekirdek.',
    },
    create() {
      const rnd = () => 'ATGC'[Math.floor(Math.random() * 4)];
      const s = { r: 0, off: 0, seq: [], fill: [], state: 'play', ok: 0, bounce: 0, gaps: 0, total: 0, rej: null, stun: 0, hint1: false, endT: 0, arm: 0 };
      G.dbg = s; // test/hata ayıklama için
      function startRound() {
        const R = ROUNDS[s.r];
        s.seq = Array.from({ length: R.n }, rnd);
        s.fill = s.seq.map(() => null);
        s.off = FX + 260;
        s.state = 'play';
        s.total += R.n;
        refresh();
      }
      const ui = G.ui;
      ui.clear();
      const gB = ui.group('🧩 Nükleotit tak (klavye: A T G C)');
      for (const b of 'ATGC') ui.btn(gB, `<span style="color:${COL[b]}">■</span> ${b}<small>${NAME[b]}</small>`, () => place(b), 'small');
      function refresh() {
        G.hudInfo(`🧬 Kopya ${s.r + 1}/3 · ✅ ${s.ok} · 💥 Uymayan: ${s.bounce} · ⚠️ Boşluk: ${s.gaps}`);
      }
      function active() {
        let best = -1, bd = 1e9;
        s.seq.forEach((b, i) => {
          const d = Math.abs(s.off + i * SP - BX);
          if (!s.fill[i] && d < SP * 0.55 && d < bd) { bd = d; best = i; }
        });
        return best;
      }
      function place(b) {
        if (s.state !== 'play' || s.stun > 0) return;
        const i = active();
        if (i < 0) { G.sfx.click(); return; }
        s.arm = 0.25;
        if (PAIR[s.seq[i]] === b) {
          s.fill[i] = b;
          s.ok++;
          G.sfx.coin();
          G.burst(s.off + i * SP, TY + D - 20, 8, [COL[b], '#fff'], { speed: 90, g: 0 });
        } else {
          s.bounce++;
          s.stun = 0.35;
          s.rej = { b, x: s.off + i * SP, y: TY + D, t: 0 };
          G.sfx.fail();
          if (!s.hint1) {
            s.hint1 = true;
            G.say('Bu parça oraya <b>oturmadı</b>! 🧩 Parçaların uçlarına bak: her çıkıntı ancak kendi şeklindeki <b>girintiye</b> oturur.');
          }
        }
        refresh();
      }
      G.say('Hücre bölünmek üzere ve DNA\'sının bir kopyası lazım! 🧬 DNA fermuarı açılıyor. Açılan zincirin her basamağına <b>uyan nükleotiti</b> tak. Parçaların uçlarındaki şekillere dikkat!');
      startRound();

      return {
        onKey(code) {
          const m = { KeyA: 'A', KeyT: 'T', KeyG: 'G', KeyC: 'C', Digit1: 'A', Digit2: 'T', Digit3: 'G', Digit4: 'C' };
          if (m[code]) place(m[code]);
        },
        onPointer(x, y) {
          // tepsiden parça seçme
          if (y > 440) {
            const i = Math.floor((x - 600) / 85);
            if (i >= 0 && i < 4 && x >= 600) place('ATGC'[i]);
          }
        },
        update(dt) {
          s.stun = Math.max(0, s.stun - dt);
          s.arm = Math.max(0, s.arm - dt);
          if (s.rej) { s.rej.t += dt; if (s.rej.t > 0.6) s.rej = null; }
          if (s.state === 'play') {
            s.off -= ROUNDS[s.r].v * dt;
            s.seq.forEach((b, i) => {
              if (!s.fill[i] && s.off + i * SP < BX - SP * 0.55) {
                s.fill[i] = 'x';
                s.gaps++;
                G.sfx.hit();
                refresh();
              }
            });
            if (s.off + (s.seq.length - 1) * SP < BX - SP) {
              s.state = 'copied';
              s.endT = 0;
              G.sfx.ok();
              const cnt = (b) => s.seq.filter((q) => q === b).length + s.seq.filter((q) => PAIR[q] === b).length;
              G.say(`Kopya tamam! 🎉 Artık <b>iki özdeş DNA</b> var: her birinde bir <b>eski</b>, bir <b>yeni</b> zincir. Say bakalım: bu DNA'da A: ${cnt('A')}, T: ${cnt('T')}, G: ${cnt('G')}, C: ${cnt('C')}. <b>A hep T ile, G hep C ile</b> eşleşti!`);
              G.later(() => {
                if (s.r < ROUNDS.length - 1) {
                  s.r++;
                  G.say(s.r === 1 ? 'Hücre hızlandı! ⏩ Yeni bir DNA parçası geliyor, eşlenme sürsün.' : 'Son ve en hızlı kopya! 🧬 Hücre bölünmeden yetiştir!');
                  startRound();
                } else {
                  s.state = 'outro';
                  G.say('Harika! Peki bu DNA nerede? 🔍 DNA paketlenip <b>kromozomu</b> oluşturur, kromozomlar <b>çekirdekte</b> durur. DNA\'nın bir özelliği belirleyen parçasına <b>gen</b> denir.');
                  G.later(() => G.finish(Math.max(100, (1000 * s.ok) / s.total - 12 * s.bounce)), 6500);
                }
              }, 4200);
            }
          } else if (s.state === 'copied') s.endT += dt;
        },
        draw(c) {
          const g = c.createLinearGradient(0, 0, 0, G.H);
          g.addColorStop(0, '#2a1640');
          g.addColorStop(1, '#4a2a5e');
          c.fillStyle = g;
          c.fillRect(0, 0, G.W, G.H);
          // çekirdek zarı süsü
          c.fillStyle = 'rgba(255,255,255,0.05)';
          for (let i = 0; i < 18; i++) c.fillRect((i * 137 + G.time * 6) % G.W, (i * 71) % G.H, 6, 6);
          if (s.state === 'outro') return drawOutro(c);
          const split = s.state === 'copied' ? Math.min(1, s.endT / 1.2) : 0;
          // kalıp zincir + eski eş zincir
          s.seq.forEach((b, i) => {
            const x = s.off + i * SP;
            if (x < -40 || x > G.W + 40) return;
            const dy = split * -40;
            drawBase(c, x, TY + dy, b, 1);
            drawBackbone(c, x, TY + dy);
            if (x > FX) {
              drawBase(c, x, TY + D, PAIR[b], -1);
              drawBackbone(c, x, TY + D);
            } else {
              // fermuar açılırken eski eş zincir aşağı uzaklaşır (diğer kopya)
              const dd = Math.min(170, (FX - x) * 0.9) + split * 20;
              const y2 = TY + D + dd + 70;
              drawBase(c, x, y2, PAIR[b], -1, 0.8, s.state === 'copied' ? 1 : 0.45);
              drawBackbone(c, x, y2, 0.8);
              if (s.state === 'copied') {
                drawBase(c, x, y2 - D * 0.8, b, 1, 0.8, split);
                drawBackbone(c, x, y2 - D * 0.8, 0.8);
              }
              const f = s.fill[i];
              if (f && f !== 'x') {
                drawBase(c, x, TY + D + dy, f, -1);
                drawBackbone(c, x, TY + D + dy);
              } else if (f === 'x') {
                c.fillStyle = 'rgba(255,60,60,0.8)';
                c.fillRect(x - 13, TY + D + dy - 10, 26, 20);
                G.text(c, '!', x, TY + D + dy + 7, { size: 16, align: 'center' });
              }
            }
          });
          if (s.state === 'copied') {
            G.text(c, '← 1. DNA (eski + yeni zincir)', 540, TY + 30, { size: 15, color: '#ffd84a' });
            G.text(c, '← 2. DNA (diğer eski zincir + yeni zincir)', 540, 420, { size: 15, color: '#ffd84a' });
          }
          // fermuar (helikaz) ve kopyalayıcı
          if (s.state === 'play') {
            c.fillStyle = '#8e44ad';
            c.fillRect(FX - 6, TY + 20, 22, 54);
            c.fillStyle = '#d2a8ff';
            c.fillRect(FX - 2, TY + 30, 14, 34);
            G.text(c, 'fermuar', FX + 5, TY + 92, { size: 11, align: 'center', color: '#d2a8ff', bold: false });
            // takma bölgesi
            const i = active();
            c.strokeStyle = i >= 0 ? '#ffd84a' : 'rgba(255,255,255,0.3)';
            c.lineWidth = 3;
            c.setLineDash([6, 4]);
            c.strokeRect(BX - 22, TY + D - 64, 44, 76);
            c.setLineDash([]);
            G.drawHero(c, FX + 60, 420 + (s.arm > 0 ? -6 : 0), { u: 3, color: (G.player && G.player.color) || '#3aa0ff', phase: G.time * 3 });
            G.text(c, 'Kopyalayıcı (sen)', FX + 60, 438, { size: 12, align: 'center', bold: false });
          }
          if (s.rej) {
            const t = s.rej.t;
            c.save();
            c.translate(s.rej.x + t * 120, s.rej.y + t * 160);
            c.rotate(t * 6);
            drawBase(c, 0, 0, s.rej.b, -1, 0.9, 1 - t / 0.6);
            c.restore();
          }
          // bilgi: nükleotit
          G.panel(c, 12, 12, 250, 92);
          G.text(c, 'NÜKLEOTİT =', 24, 34, { size: 13, color: '#ffd84a' });
          drawBackbone(c, 50, 70);
          drawBase(c, 50, 81, 'A', 1, 0.45);
          G.text(c, 'fosfat', 96, 62, { size: 11, color: '#ff9f43', bold: false });
          G.text(c, '+ şeker', 96, 78, { size: 11, color: '#cfd6dd', bold: false });
          G.text(c, '+ organik baz', 96, 94, { size: 11, color: '#e74c3c', bold: false });
          G.text(c, `Kopya ${s.r + 1} / 3`, G.W - 20, 34, { size: 16, align: 'right', color: '#ffd84a' });
          // parça tepsisi
          G.panel(c, 590, 440, 350, 90);
          [...'ATGC'].forEach((b, i) => {
            const x = 600 + i * 85 + 42;
            drawBase(c, x, 520, b, -1, 0.8);
            G.text(c, `[${b}]`, x + 26, 470, { size: 11, color: '#ccc', bold: false });
          });
        },
      };

      function drawOutro(c) {
        const items = [
          ['Nükleotit', 110],
          ['DNA', 300],
          ['Gen', 470],
          ['Kromozom', 640],
          ['Çekirdek', 830],
        ];
        G.text(c, 'Küçükten büyüğe', G.W / 2, 90, { size: 24, align: 'center', color: '#ffd84a' });
        items.forEach(([n, x], i) => {
          G.text(c, n, x, 420, { size: 18, align: 'center' });
          if (i < items.length - 1) G.text(c, '→', x + 90, 300, { size: 30, align: 'center', color: '#ffd84a' });
        });
        // nükleotit
        drawBackbone(c, 110, 240);
        drawBase(c, 110, 251, 'G', 1, 0.9);
        // DNA merdiven
        for (let i = 0; i < 5; i++) {
          const y = 200 + i * 34, b = 'ATGCA'[i];
          c.fillStyle = COL[b]; c.fillRect(262, y, 38, 14);
          c.fillStyle = COL[PAIR[b]]; c.fillRect(300, y, 38, 14);
          c.fillStyle = '#9aa3ad'; c.fillRect(252, y - 4, 10, 22); c.fillRect(338, y - 4, 10, 22);
        }
        // gen = DNA'nın parçası
        for (let i = 0; i < 7; i++) {
          c.fillStyle = i >= 2 && i <= 4 ? '#ffd84a' : '#7f8c8d';
          c.fillRect(400 + i * 20, 290, 18, 18);
        }
        G.text(c, 'bir özelliği belirler', 470, 340, { size: 11, align: 'center', bold: false, color: '#ffd84a' });
        // kromozom (X)
        c.fillStyle = '#c0392b';
        c.save(); c.translate(640, 300);
        for (const a of [0.45, -0.45]) { c.save(); c.rotate(a); c.fillRect(-12, -70, 24, 140); c.restore(); }
        c.fillStyle = '#ffd84a'; c.fillRect(-14, -40, 28, 10);
        c.restore();
        // çekirdek
        c.fillStyle = 'rgba(155,89,182,0.6)';
        c.beginPath(); c.arc(830, 300, 80, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#d2a8ff'; c.lineWidth = 4; c.stroke();
        c.fillStyle = '#c0392b';
        for (let i = 0; i < 6; i++) { c.save(); c.translate(790 + (i % 3) * 38, 275 + Math.floor(i / 3) * 50); c.rotate(i); c.fillRect(-4, -16, 8, 32); c.rotate(0.9); c.fillRect(-4, -16, 8, 32); c.restore(); }
      }
    },
  });
})();

/* Madde 5 – Isı Mutfağı: Isı ve sıcaklık, öz ısı, kütle, hal değişimi (ısınma eğrisi) */
(function () {
  'use strict';
  const ROOM = 20;
  const BX = (i) => 110 + i * 175; // ocak merkezleri
  const GP = { x: 590, y: 120, w: 352, h: 250 }; // grafik paneli
  const TASKS = [
    { title: 'Üç kap, üç madde', target: 60, P: 840, pots: [['Su', 100, 4.18, '#3aa0ff'], ['Zeytinyağı', 100, 2.0, '#e8c43a'], ['Kum', 100, 0.8, '#d9b77a']],
      say: 'Kafe açılıyor! ☕ Üç özdeş ocakta <b>eşit kütlede (100 g)</b> su, zeytinyağı ve kum var. Hepsi 20 °C. Ocakları yak ve her kabı <b>tam 60 °C</b> olduğunda kaldır (kaba ya da tuşuna tıkla). Hangisi önce ısınacak, izle! 👀' },
    { title: 'Az su, çok su', target: 50, P: 1680, pots: [['Su 100 g', 100, 4.18, '#3aa0ff'], ['Su 200 g', 200, 4.18, '#1f6fd0']],
      say: 'Şimdi iki kapta da <b>su</b> var ama biri <b>100 g</b>, diğeri <b>200 g</b>. Ocaklar yine özdeş. Her kabı <b>tam 50 °C</b>\'de kaldır. Hangisi daha çok ısı alacak?' },
  ];
  const C_ICE = 2.1, C_W = 4.18, LF = 334, LV = 2260;

  G.LEVELS.push({
    id: 'isi',
    unit: 'madde',
    no: 5,
    title: 'Isı Mutfağı',
    topic: 'Maddenin Isı ile Etkileşimi',
    emoji: '♨️',
    tile: 'rock',
    desc: 'Kapları tam sıcaklıkta ocaktan al, buzu buhara çevir. Grafik her şeyi anlatıyor!',
    card: {
      title: 'Isı, Sıcaklık ve Hal Değişimi',
      text: '<b>Isı</b> bir enerji türüdür, sıcak maddeden soğuk maddeye aktarılır (birimi joule, J; kalori de kullanılır). <b>Sıcaklık</b> taneciklerin ortalama hareket enerjisinin ölçüsüdür, termometreyle ölçülür (°C).<br><b>Öz ısı (c)</b>: 1 gram maddenin sıcaklığını 1 °C artırmak için gereken ısıdır, maddeler için <b>ayırt edici</b> bir özelliktir. Suyun öz ısısı büyüktür, bu yüzden geç ısınır, geç soğur (deniz kenarında iklim ılıman).<br>Alınan ısı: <b>Q = m · c · ΔT</b>. Kütle artarsa aynı sıcaklık artışı için daha çok ısı gerekir.<br><b>Hal değişimi</b> sırasında (erime, kaynama) madde ısı aldığı hâlde <b>sıcaklık değişmez</b>; ısı tanecikler arasındaki bağları gevşetmeye harcanır (Q = m · L). Saf suyun erime noktası 0 °C, kaynama noktası (deniz seviyesinde) 100 °C\'dir.',
    },
    create() {
      const s = { task: 0, pots: [], on: false, t: 0, pts: 0, lifts: [], phase: 'heat', hist: [], sampleT: 0,
        ice: { mi: 100, mw: 0, ms: 0, T: -30, Q: 0, pours: { mix: false, boil: false } }, done: false };
      G.dbg = s; // test/hata ayıklama için
      const ui = G.ui;

      function startTask() {
        const T = TASKS[s.task];
        s.pots = T.pots.map(([n, m, c, col]) => ({ n, m, c, col, T: ROOM, Q: 0, lifted: false, hist: [[0, ROOM]] }));
        s.on = false; s.t = 0;
        ui.clear();
        const g = ui.group('🔥 Ocaklar');
        s.onBtn = ui.btn(g, '🔥 Ocakları yak', () => { if (!s.on && s.pots.some((p) => !p.lifted)) { s.on = true; s.onBtn.classList.add('sel'); G.sfx.crack(); } }, 'go big');
        const g2 = ui.group('🧤 Kaldır');
        s.pots.forEach((p, i) => ui.btn(g2, `${i + 1}) ${p.n}`, () => lift(i)));
        G.say(T.say);
        refresh();
      }
      function lift(i) {
        const p = s.pots[i];
        if (!p || p.lifted || !s.on) return;
        const T = TASKS[s.task];
        p.lifted = true;
        const err = Math.abs(p.T - T.target);
        const pts = Math.max(40, Math.round(140 - err * 25));
        s.pts += pts;
        s.lifts.push({ n: p.n, T: p.T, Q: p.Q });
        G.sfx.coin();
        G.burst(BX(i), 300, 14, ['#ffd84a', '#fff'], { speed: 100 });
        const left = s.pots.filter((q) => !q.lifted);
        let msg = `${p.n} <b>${G.fmt(p.T, 1)} °C</b>'de kaldırıldı (+${pts}). Aldığı ısı: <b>${Math.round(p.Q)} J</b>.`;
        if (!left.length) {
          s.on = false;
          if (s.task === 0) msg += '<br>Gördün mü? Ocaklar aynı ısıyı verdi ama <b>kum</b> çok hızlı, <b>su</b> çok yavaş ısındı. Her maddenin <b>öz ısısı</b> farklı: su 4,18 · zeytinyağı 2,0 · kum 0,8 J/g°C. Öz ısısı büyük olan geç ısınır!';
          else msg += `<br>İkisi de aynı sıcaklığa çıktı ama <b>200 g</b> su, 100 g suyun yaklaşık <b>2 katı</b> ısı aldı! Q = m · c · ΔT: kütle artınca gereken ısı da artar.`;
          G.sfx.ok();
          G.later(() => { s.task++; if (s.task < TASKS.length) startTask(); else startIce(); }, 7500);
        }
        G.say(msg);
        refresh();
      }
      function startIce() {
        s.phase = 'ice';
        s.t = 0;
        s.hist = [[0, s.ice.T]];
        ui.clear();
        const g = ui.group('🔥 Ocak');
        ui.hold(g, '🔥 Isıt (basılı tut)', 'Space', 'go big');
        const g2 = ui.group('🥤 Müşteri');
        ui.btn(g2, '🥤 Bardağa dök', pour, 'big');
        G.say('Son sipariş! 🧊 Kapta <b>−30 °C</b>\'de 100 g buz var. Ocağı basılı tutarak ısıt. Müşteriler istiyor: <b>1)</b> İçinde hem <b>buz hem su</b> olan bir bardak <b>2)</b> <b>Kaynamakta olan</b> su. Doğru anda <b>Bardağa dök</b>! Grafiği izle 📈');
        refresh();
      }
      function pour() {
        const I = s.ice;
        if (s.phase !== 'ice') return;
        const tot = I.mi + I.mw;
        const fr = tot ? I.mw / tot : 0;
        if (!I.pours.mix && I.mi > 0 && I.mw > 0 && fr > 0.15 && fr < 0.85) {
          I.pours.mix = true; s.pts += 150; G.sfx.ok();
          G.say(`🧊💧 Buzlu su servis edildi! Termometreye bak: buz erirken sıcaklık <b>0 °C</b>\'de sabit kaldı. Ocak ısı veriyor ama bu ısı <b>erimeye</b> harcanıyor (erime ısısı). Isıtmaya devam! ${I.pours.boil ? '' : 'Sırada kaynayan su var.'}`);
        } else if (!I.pours.boil && I.ms > 0.5 && I.mw > 0) {
          I.pours.boil = true; s.pts += 150; G.sfx.ok();
          G.say('♨️ Kaynayan su servis edildi! Su kaynarken sıcaklık <b>100 °C</b>\'de sabit kaldı; verilen ısı suyu <b>buhara</b> çevirmeye harcandı (buharlaşma ısısı).');
        } else {
          G.sfx.fail();
          const st = I.mi > 0 && I.mw === 0 ? 'Kapta sadece buz var.' : I.mi > 0 ? 'Neredeyse hepsi ' + (fr <= 0.15 ? 'buz.' : 'su oldu.') : I.ms <= 0.5 ? `Su ${G.fmt(I.T, 0)} °C, henüz kaynamıyor.` : 'Bu servis zaten yapıldı.';
          s.pts -= 20;
          G.say(`Müşteri bunu istemedi 🙁 ${st}`);
        }
        refresh();
        if (I.pours.mix && I.pours.boil && !s.done) {
          s.done = true;
          G.later(() => G.say('Isınma grafiğine bak 📈: Sıcaklık arttı → <b>0 °C</b>\'de düz çizgi (erime) → arttı → <b>100 °C</b>\'de düz çizgi (kaynama). Hal değişimi sırasında sıcaklık <b>sabit</b> kalır. Bu sıcaklıklar saf suyu tanımamızı sağlar: ayırt edici özellik!'), 4000);
          G.later(() => G.finish(Math.max(150, Math.min(1000, s.pts))), 11000);
        }
      }
      function refresh() {
        if (s.phase === 'heat') G.hudInfo(`🍳 Görev ${s.task + 1}/3: ${TASKS[s.task].title} · 🎯 ${TASKS[s.task].target} °C · ⭐ ${s.pts}`);
        else G.hudInfo(`🍳 Görev 3/3: Buzdan buhara · 🧊💧 ${s.ice.pours.mix ? '✅' : '⬜'} · ♨️ ${s.ice.pours.boil ? '✅' : '⬜'} · ⭐ ${s.pts}`);
      }
      startTask();

      function stepIce(dt, P) {
        const I = s.ice;
        let q = P * dt;
        I.Q += q;
        while (q > 1e-6) {
          if (I.mi > 0 && I.T < 0) { const need = I.mi * C_ICE * (0 - I.T); if (q >= need) { q -= need; I.T = 0; } else { I.T += q / (I.mi * C_ICE); q = 0; } }
          else if (I.mi > 0) { const m = Math.min(I.mi, q / LF); I.mi -= m; I.mw += m; q -= m * LF; if (I.mi < 1e-6) I.mi = 0; }
          else if (I.T < 100) { const need = I.mw * C_W * (100 - I.T); if (q >= need) { q -= need; I.T = 100; } else { I.T += q / (I.mw * C_W); q = 0; } }
          else { const m = Math.min(I.mw, q / LV); I.mw -= m; I.ms += m; q -= m * LV; if (I.mw <= 1e-6) { I.mw = 0; q = 0; } }
        }
      }

      return {
        onPointer(x, y) {
          if (s.phase !== 'heat') return;
          s.pots.forEach((p, i) => { if (Math.abs(x - BX(i)) < 70 && y > 200 && y < 430) lift(i); });
        },
        onKey(code) {
          const k = { Digit1: 0, Digit2: 1, Digit3: 2 }[code];
          if (k !== undefined && s.phase === 'heat') lift(k);
          if (code === 'KeyD' || code === 'Enter') pour();
        },
        update(dt) {
          if (s.phase === 'heat') {
            if (!s.on) return;
            s.t += dt;
            const P = TASKS[s.task].P;
            for (const p of s.pots) {
              if (p.lifted) p.T += (ROOM - p.T) * dt * 0.03;
              else { p.T += (P * dt) / (p.m * p.c); p.Q += P * dt; if (p.T > 130) p.T = 130; }
            }
            s.sampleT += dt;
            if (s.sampleT > 0.15) { s.sampleT = 0; for (const p of s.pots) p.hist.push([s.t, p.T]); }
          } else {
            const heat = G.down('Space') && !s.done;
            if (heat) { s.t += dt; stepIce(dt, 5000); }
            s.sampleT += dt;
            if (heat && s.sampleT > 0.12) { s.sampleT = 0; s.hist.push([s.ice.Q / 5000, s.ice.T]); }
            if (heat && Math.floor(s.t * 3) !== s.lt) { s.lt = Math.floor(s.t * 3); refresh(); }
          }
        },
        draw(c) {
          for (let x = 0; x < G.W; x += 48) for (let y = 0; y < G.H; y += 48) G.tile(c, y > 430 ? 'planks' : 'bricks', x, y, 48);
          c.fillStyle = 'rgba(15,10,10,0.45)'; c.fillRect(0, 0, G.W, G.H);
          // tezgâh
          c.fillStyle = '#5a3a1a'; c.fillRect(0, 430, 580, 14);
          if (s.phase === 'heat') drawPots(c); else drawIce(c);
          drawGraph(c);
        },
      };

      function burner(c, x, on) {
        c.fillStyle = '#333'; c.fillRect(x - 60, 410, 120, 20);
        c.fillStyle = '#555'; c.fillRect(x - 50, 404, 100, 8);
        if (on) for (let k = 0; k < 6; k++) {
          const h = 10 + Math.sin(G.time * 18 + k * 2 + x) * 5;
          c.fillStyle = k % 2 ? '#ffb02e' : '#3aa0ff';
          c.fillRect(x - 42 + k * 15, 404 - h, 9, h);
        }
      }
      function thermo(c, x, y, T, lo = -40, hi = 120) {
        c.fillStyle = '#eee'; c.fillRect(x - 6, y, 12, 120);
        const f = Math.max(0, Math.min(1, (T - lo) / (hi - lo)));
        c.fillStyle = '#e74c3c'; c.fillRect(x - 3, y + 116 - 110 * f, 6, 110 * f + 4);
        c.beginPath(); c.arc(x, y + 124, 9, 0, 7); c.fill();
      }
      function drawPots(c) {
        const T = TASKS[s.task];
        G.panel(c, 16, 14, 560, 92, 0.85);
        G.text(c, `🎯 Her kabı ${T.target} °C'de kaldır`, 30, 42, { size: 18, color: '#ffd84a' });
        G.text(c, `Ocak gücü: her ocak saniyede ${T.P} J ısı veriyor (hepsi aynı)`, 30, 68, { size: 14, bold: false });
        G.text(c, 'Kaba tıkla ya da 1-2-3 tuşlarına bas', 30, 92, { size: 13, bold: false, color: '#ddd' });
        s.pots.forEach((p, i) => {
          const x = BX(i);
          burner(c, x, s.on && !p.lifted);
          const py = p.lifted ? 250 : 330;
          const big = p.m > 150 ? 1.25 : 1;
          const w = 96 * big, h = 70 * big;
          c.fillStyle = '#8a8f99'; c.fillRect(x - w / 2, py + 74 - h, w, h);
          c.fillStyle = p.col; c.fillRect(x - w / 2 + 6, py + 74 - h + 10, w - 12, h - 16);
          if (p.T > 70 && p.n.startsWith('Su')) { c.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 4; k++) c.fillRect(x - 30 + k * 18, py + 74 - h - 10 - ((G.time * 30 + k * 13) % 30), 6, 6); }
          c.fillStyle = '#555'; c.fillRect(x - w / 2 - 14, py + 74 - h + 6, 14, 8); c.fillRect(x + w / 2, py + 74 - h + 6, 14, 8);
          if (p.lifted) G.text(c, '🧤', x, py - 6, { size: 22, align: 'center', shadow: false });
          thermo(c, x + w / 2 + 22, 190, p.T);
          G.text(c, `${G.fmt(p.T, 1)} °C`, x, 180, { size: 20, align: 'center', color: Math.abs(p.T - T.target) < 3 ? '#7dff8a' : p.T > T.target ? '#ff9a5a' : '#fff' });
          G.text(c, `${i + 1}) ${p.n}`, x, 160, { size: 14, align: 'center', color: p.col });
          G.text(c, `Q = ${Math.round(p.Q)} J`, x, 470, { size: 14, align: 'center' });
          G.text(c, `m = ${p.m} g`, x, 492, { size: 12, align: 'center', bold: false });
          if (s.task === 0 && p.lifted) G.text(c, `c = ${G.fmt(p.c, 2)} J/g°C`, x, 512, { size: 12, align: 'center', bold: false, color: '#ffd84a' });
        });
      }
      function drawIce(c) {
        const I = s.ice;
        G.panel(c, 16, 14, 560, 92, 0.85);
        G.text(c, '🧊 → 💧 → ♨️  Buzu ısıt, doğru anda dök', 30, 42, { size: 18, color: '#ffd84a' });
        G.text(c, `Buz: ${G.fmt(I.mi, 0)} g · Su: ${G.fmt(I.mw, 0)} g · Buhar: ${G.fmt(I.ms, 0)} g`, 30, 70, { size: 15, bold: false });
        G.text(c, `Verilen ısı: ${Math.round(I.Q / 1000)} kJ`, 30, 94, { size: 14, bold: false, color: '#ddd' });
        const x = 230;
        burner(c, x, G.down('Space') && !s.done);
        c.fillStyle = '#8a8f99'; c.fillRect(x - 70, 290, 140, 114);
        c.fillStyle = '#1b2a3a'; c.fillRect(x - 62, 298, 124, 100);
        const wl = (I.mw / 100) * 90;
        c.fillStyle = '#3aa0ff'; c.fillRect(x - 62, 398 - wl, 124, wl);
        const r = G.rng(3);
        const nIce = Math.ceil(I.mi / 10);
        for (let k = 0; k < nIce; k++) G.tile(c, 'ice', x - 56 + (k % 5) * 24, 374 - Math.floor(k / 5) * 22 - (I.mw > 5 ? wl * 0.3 : 0) + r() * 2, 22);
        if (I.T >= 100 && I.mw > 0) {
          c.fillStyle = 'rgba(255,255,255,0.8)';
          for (let k = 0; k < 8; k++) { const yy = 398 - ((G.time * 60 + k * 23) % Math.max(10, wl)); c.fillRect(x - 55 + k * 15, yy, 5, 5); }
          c.fillStyle = 'rgba(255,255,255,0.35)';
          for (let k = 0; k < 6; k++) c.fillRect(x - 50 + k * 20 + Math.sin(G.time * 2 + k) * 6, 250 - ((G.time * 40 + k * 20) % 120), 14, 10);
        }
        thermo(c, x + 110, 250, I.T);
        G.text(c, `${G.fmt(I.T, 1)} °C`, x + 110, 236, { size: 20, align: 'center' });
        const st = I.mi > 0 && I.T < 0 ? 'Buz ısınıyor' : I.mi > 0 ? '🧊 ERİME: sıcaklık sabit!' : I.T < 100 ? 'Su ısınıyor' : I.mw > 0 ? '♨️ KAYNAMA: sıcaklık sabit!' : 'Hepsi buhar oldu';
        G.text(c, st, x, 470, { size: 17, align: 'center', color: '#ffd84a' });
        // bardaklar
        [['🧊💧', I.pours.mix], ['♨️', I.pours.boil]].forEach(([ic, ok], k) => {
          const bx = 420 + k * 76;
          c.fillStyle = 'rgba(220,245,255,0.3)'; c.fillRect(bx, 330, 50, 70);
          c.strokeStyle = '#e6f6ff'; c.lineWidth = 2; c.strokeRect(bx, 330, 50, 70);
          if (ok) { c.fillStyle = '#3aa0ff'; c.fillRect(bx + 3, 350, 44, 48); }
          G.text(c, ic, bx + 25, 320, { size: 20, align: 'center', shadow: false });
          G.text(c, ok ? '✅' : '⬜', bx + 25, 424, { size: 16, align: 'center', shadow: false });
        });
      }
      function drawGraph(c) {
        const { x, y, w, h } = GP;
        G.panel(c, x - 10, y - 106, w + 20, h + 190, 0.88);
        G.text(c, '📈 Sıcaklık – zaman grafiği', x + 4, y - 80, { size: 15, color: '#ffd84a' });
        const ice = s.phase === 'ice';
        const lo = ice ? -40 : 0, hi = ice ? 120 : 140;
        const tmax = ice ? 34 : s.task === 0 ? 26 : 22;
        const X = (t) => x + 30 + (t / tmax) * (w - 40), Y = (T) => y + h - ((T - lo) / (hi - lo)) * (h + 60) + 40;
        c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x + 30, Y(hi)); c.lineTo(x + 30, Y(lo)); c.lineTo(x + w - 6, Y(lo)); c.stroke();
        for (let T = lo; T <= hi; T += 20) {
          G.text(c, `${T}`, x + 24, Y(T) + 4, { size: 10, align: 'right', bold: false });
          c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(x + 31, Y(T), w - 38, 1);
        }
        G.text(c, '°C', x + 12, Y(hi) - 8, { size: 11, bold: false });
        G.text(c, ice ? 'verilen ısı / zaman →' : 'zaman →', x + w - 8, Y(lo) + 18, { size: 11, align: 'right', bold: false });
        if (!ice) {
          const tg = TASKS[s.task].target;
          c.setLineDash([6, 4]); c.strokeStyle = '#7dff8a';
          c.beginPath(); c.moveTo(x + 31, Y(tg)); c.lineTo(x + w - 6, Y(tg)); c.stroke(); c.setLineDash([]);
          G.text(c, `hedef ${tg}`, x + w - 8, Y(tg) - 4, { size: 11, align: 'right', color: '#7dff8a' });
          s.pots.forEach((p) => {
            c.strokeStyle = p.col; c.lineWidth = 3; c.beginPath();
            p.hist.forEach(([t, T], k) => { const px = X(Math.min(t, tmax)), py = Y(Math.min(hi, T)); k ? c.lineTo(px, py) : c.moveTo(px, py); });
            c.stroke();
          });
          s.pots.forEach((p, i) => { c.fillStyle = p.col; c.fillRect(x + 4 + i * 116, y + h + 58, 12, 12); G.text(c, p.n, x + 20 + i * 116, y + h + 69, { size: 12, bold: false }); });
        } else {
          for (const T of [0, 100]) { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,216,74,0.6)'; c.beginPath(); c.moveTo(x + 31, Y(T)); c.lineTo(x + w - 6, Y(T)); c.stroke(); c.setLineDash([]); }
          c.strokeStyle = '#ff6b5a'; c.lineWidth = 3; c.beginPath();
          s.hist.forEach(([t, T], k) => { const px = X(Math.min(t, tmax)), py = Y(T); k ? c.lineTo(px, py) : c.moveTo(px, py); });
          c.stroke();
          if (s.ice.mw > 0 || s.ice.ms > 0) G.text(c, 'erime', X(4.5), Y(0) - 8, { size: 12, color: '#ffd84a' });
          if (s.ice.ms > 0) G.text(c, 'kaynama', X(19), Y(100) - 8, { size: 12, color: '#ffd84a' });
        }
      }
    },
  });
})();

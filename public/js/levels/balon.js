/* Bölüm 5 – Zirve Balonları: Açık hava basıncı yükseldikçe azalır (Torricelli) */
(function () {
  'use strict';
  const Pa = (h) => 76 * Math.exp(-h / 8000); // cmHg
  const BASE = { x: 220, y: 470 }, TOPP = { x: 860, y: 250 };
  const HMAX = 3000;
  const STATIONS = [0, 1000, 2000, 3000];
  const ROUNDS = [
    { from: 0, to: 1000, min: 0.85 },
    { from: 0, to: 3000, min: 0.85 },
    { from: 0, to: 2000, min: 0.85 },
    { from: 3000, to: 0, min: 0.6 },
  ];
  const INTRO = [
    'Dağdaki kamplar parti veriyor! 🎉 Balonu şişir ve teleferikle gönder. Balon vardığında <b>en az %85 dolu</b> olmalı ama <b>patlamamalı</b>. Soldaki barometreyi izlemeyi unutma!',
    'Sıradaki teslimat <b>zirveye: 3000 m</b>! Balon yine en az %85 dolu varmalı.',
    'Şimdi <b>2000 m</b> kampına. Artık balonun yolda ne yapacağını tahmin edebilirsin!',
    'Son görev ters yönde: <b>Zirvede</b> şişirdiğin balonu köye <b>indir</b>. Köyde en az <b>%60 dolu</b> olmalı.',
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const pos = (h) => ({ x: lerp(BASE.x, TOPP.x, h / HMAX), y: lerp(BASE.y, TOPP.y, h / HMAX) });

  G.LEVELS.push({
    id: 'balon',
    no: 5,
    title: 'Zirve Balonları',
    topic: 'Açık Hava Basıncı',
    emoji: '🎈',
    tile: 'stone',
    desc: 'Balonları teleferikle dağ kamplarına patlatmadan ulaştır.',
    card: {
      title: 'Yükseldikçe Hava İncelir',
      text: 'Havanın da ağırlığı vardır; bu ağırlığın oluşturduğu basınca <b>açık hava basıncı</b> denir. <b>Yükseklik arttıkça azalır</b>.<br>Deniz seviyesinde yaklaşık <b>76 cmHg</b>\'dır (Torricelli deneyi).<br>Dağa çıkınca kapalı cips paketleri şişer, inince kapalı pet şişeler büzülür; uçakta ve yüksek yerlerde kulakların bu yüzden tıkanır.',
    },
    create() {
      const s = { r: 0, h: 0, V: 0.3, V0: 0.3, state: 'inflate', fails: 0, scores: [], t: 0, msgFull: false };
      const RD = () => ROUNDS[s.r];
      s.h = RD().from;
      const ui = G.ui;
      ui.clear();
      const gA = ui.group('🎈 Balon (↑ ↓ tuşları da olur)');
      ui.hold(gA, '🎈 Şişir', 'ArrowUp', 'go');
      ui.hold(gA, '💨 Havasını al', 'ArrowDown');
      const gB = ui.group('🚡 Teleferik (Enter)');
      ui.btn(gB, 'Teleferiği Gönder ▶', send, 'big');

      function refresh() {
        const rd = RD();
        G.hudInfo(`🎯 Görev ${s.r + 1}/4: <b>${rd.from} m → ${rd.to} m</b> · varışta en az <b>%${Math.round(rd.min * 100)}</b> · 💥 Hata: <b>${s.fails}</b>`);
      }
      refresh();
      G.say(INTRO[0]);

      function send() {
        if (s.state !== 'inflate') return;
        s.V0 = s.V;
        s.state = 'travel';
        G.beep(330, 0.15, 'triangle', 0.05);
      }
      function resetRound() {
        s.state = 'inflate';
        s.h = RD().from;
        s.V = 0.3;
        refresh();
      }
      function arrive() {
        const rd = RD();
        if (s.V >= rd.min) {
          s.state = 'win';
          G.sfx.ok();
          const p = pos(s.h);
          G.burst(p.x, p.y - 120, 40, ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#fff'], { speed: 200 });
          s.scores.push(Math.max(100, 250 - 70 * s.fails));
          const up = rd.to > rd.from;
          G.say(up
            ? `Tam isabet! 🎉 Yükseldikçe hava basıncı ${G.fmt(Pa(rd.from), 0)} cmHg'den ${G.fmt(Pa(rd.to), 0)} cmHg'ye düştü, balon <b>şişti</b>. Sen de buna göre az şişirdin!`
            : 'Süper! 🎉 Aşağı inerken hava basıncı <b>arttı</b> ve balonu <b>sıkıştırıp küçülttü</b>. Bu yüzden zirvede neredeyse tam şişirmen gerekiyordu.');
          G.later(() => {
            s.r++;
            s.fails = 0;
            if (s.r >= ROUNDS.length) {
              G.finish(s.scores.reduce((a, b) => a + b, 0));
              return;
            }
            resetRound();
            G.say(INTRO[s.r]);
          }, 3800);
        } else {
          s.state = 'flat';
          s.fails++;
          G.sfx.fail();
          G.say(rd.to > rd.from
            ? `Balon sadece <b>%${Math.round(s.V * 100)}</b> dolu vardı, sönük kaldı. Biraz daha şişirebilirsin.`
            : `Balon köye varınca <b>%${Math.round(s.V * 100)}</b>'e küçüldü! 😮 Aşağıda hava basıncı daha büyük ve balonu sıkıştırıyor. Zirvede daha çok şişir!`);
          G.later(resetRound, 3000);
        }
        refresh();
      }

      return {
        onKey(code) {
          if (code === 'Enter') send();
        },
        update(dt) {
          s.t += dt;
          if (s.state === 'inflate') {
            if (G.down('ArrowUp', 'KeyW')) s.V += 0.22 * dt;
            if (G.down('ArrowDown', 'KeyS')) s.V -= 0.3 * dt;
            if (s.V > 1) {
              s.V = 1;
              if (!s.msgFull) { s.msgFull = true; G.say('Balon burada tam dolu (%100). Daha fazla şişirirsen patlar!'); }
            }
            s.V = Math.max(0.1, s.V);
          } else if (s.state === 'travel') {
            const rd = RD();
            const dir = Math.sign(rd.to - rd.from);
            s.h += dir * 620 * dt;
            const done = dir > 0 ? s.h >= rd.to : s.h <= rd.to;
            if (done) s.h = rd.to;
            s.V = (s.V0 * Pa(rd.from)) / Pa(s.h);
            if (s.V > 1.0) {
              s.state = 'pop';
              s.fails++;
              G.sfx.pop();
              const p = pos(s.h);
              G.burst(p.x, p.y - 130, 36, ['#e74c3c', '#c0392b', '#ff8a80'], { speed: 220 });
              G.say(`PAT! 💥 ${Math.round(s.h)} metrede dışarıdaki hava basıncı ${G.fmt(Pa(s.h), 0)} cmHg'ye düştü. Dışarıdan daha az itilen balon genişledi ve patladı. <b>Daha az şişirmeyi</b> dene!`);
              refresh();
              G.later(resetRound, 3000);
              return;
            }
            if (done) arrive();
          }
        },
        draw(c) {
          G.sky(c, '#4f8ed8', '#d6ecff');
          G.clouds(c, 60, 4, 7);
          // dağ (bloklu)
          const S = 20;
          for (let x = 120; x < G.W; x += S) {
            let topY;
            if (x <= BASE.x) topY = BASE.y;
            else if (x <= TOPP.x) topY = lerp(BASE.y, TOPP.y, (x - BASE.x) / (TOPP.x - BASE.x));
            else topY = TOPP.y + (x - TOPP.x) * 1.2;
            topY = Math.round(topY / S) * S + 10;
            const altM = ((BASE.y - topY) / (BASE.y - TOPP.y)) * HMAX;
            for (let y = topY, row = 0; y < G.H; y += S, row++) {
              const name = row === 0 ? (altM > 1900 ? 'snow' : 'grass') : row < 3 && altM > 1900 ? 'snowdirt' : altM > 900 ? 'stone' : 'dirt';
              G.tile(c, name, x, y, S);
            }
          }
          for (let x = 0; x < 120; x += S) for (let y = BASE.y + 10; y < G.H; y += S) G.tile(c, y === BASE.y + 10 ? 'grass' : 'dirt', x, y, S);
          // halat
          const cable = (h) => { const p = pos(h); return { x: p.x, y: p.y - 110 }; };
          c.strokeStyle = '#333';
          c.lineWidth = 3;
          c.beginPath();
          const a = cable(0), b = cable(HMAX);
          c.moveTo(a.x - 30, a.y); c.lineTo(b.x + 30, b.y); c.stroke();
          // istasyonlar
          const rd = RD();
          STATIONS.forEach((h) => {
            const p = pos(h);
            const cb = cable(h);
            c.fillStyle = '#6b4423';
            c.fillRect(cb.x - 3, cb.y, 6, p.y - cb.y + 10);
            for (let x = p.x - 26; x < p.x + 26; x += 13) G.tile(c, 'planks', x, p.y + 6, 13, 8);
            const isTarget = h === rd.to;
            G.panel(c, p.x - 54, p.y - 6 - 42 + 70, 108, 40, isTarget ? 0.9 : 0.7);
            G.text(c, `${h} m`, p.x, p.y + 42, { size: 13, align: 'center', color: isTarget ? '#ffd84a' : '#fff' });
            G.text(c, `${G.fmt(Pa(h), 0)} cmHg`, p.x, p.y + 58, { size: 12, align: 'center', color: '#bfe3ff' });
            if (isTarget) G.text(c, '🎯 HEDEF', p.x, p.y + 10 - 30, { size: 13, align: 'center', color: '#ffd84a' });
          });
          // kabin + balon
          const cb = cable(s.h);
          c.fillStyle = '#222';
          c.fillRect(cb.x - 2, cb.y, 4, 26);
          c.fillStyle = '#c0392b';
          c.fillRect(cb.x - 24, cb.y + 26, 48, 34);
          c.fillStyle = '#d6eaf8';
          c.fillRect(cb.x - 18, cb.y + 31, 15, 12);
          c.fillRect(cb.x + 3, cb.y + 31, 15, 12);
          if (s.state !== 'pop') {
            const rad = 10 + 46 * Math.min(1.05, s.V);
            const by = cb.y - 10 - rad;
            c.strokeStyle = '#eee';
            c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(cb.x + 20, cb.y + 26); c.lineTo(cb.x + 30, by + rad); c.stroke();
            const wob = s.V > 0.95 ? Math.sin(G.time * 40) * 1.5 : 0;
            c.fillStyle = s.V > 0.95 ? '#ff3b3b' : '#e74c3c';
            c.beginPath(); c.ellipse(cb.x + 30, by, rad + wob, rad * 1.1, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(255,255,255,0.45)';
            c.beginPath(); c.ellipse(cb.x + 30 - rad * 0.4, by - rad * 0.4, rad * 0.22, rad * 0.32, -0.5, 0, Math.PI * 2); c.fill();
            G.text(c, `%${Math.round(s.V * 100)}`, cb.x + 30, by + 6, { size: 15, align: 'center' });
          }
          // Torricelli barometresi
          G.panel(c, 10, 10, 150, 440, 0.78);
          G.text(c, 'BAROMETRE', 85, 32, { size: 14, align: 'center', color: '#ffd84a' });
          G.text(c, '(Torricelli)', 85, 50, { size: 11, align: 'center', color: '#ccc', bold: false });
          const px = 4; // 1 cm = 4 px
          const tubeX = 70, dishY = 420;
          c.fillStyle = '#8e9aa6';
          c.fillRect(30, dishY, 110, 20);
          c.fillStyle = '#b8c4cf';
          c.fillRect(34, dishY + 4, 102, 12);
          c.fillStyle = 'rgba(255,255,255,0.18)';
          c.fillRect(tubeX, dishY - 340, 28, 344);
          c.strokeStyle = '#dfe6ec';
          c.lineWidth = 2;
          c.strokeRect(tubeX, dishY - 340, 28, 344);
          const cm = Pa(s.h);
          c.fillStyle = '#c9d1d9';
          c.fillRect(tubeX + 3, dishY - cm * px, 22, cm * px + 4);
          c.fillStyle = '#fff';
          for (let k = 0; k <= 80; k += 10) {
            const y = dishY - k * px;
            c.fillRect(tubeX + 28, y, 8, 2);
            G.text(c, String(k), tubeX + 40, y + 5, { size: 10, bold: false });
          }
          G.text(c, `${G.fmt(cm, 1)} cmHg`, 85, 77, { size: 15, align: 'center', color: '#bfe3ff' });
          // rakım
          G.panel(c, 780, 470, 170, 52);
          G.text(c, `Rakım: ${Math.round(s.h)} m`, 865, 502, { size: 16, align: 'center' });
          if (s.state === 'pop') G.text(c, 'PAT!', cb.x + 30, cb.y - 80, { size: 40, align: 'center', color: '#ff5252' });
        },
      };
    },
  });
})();

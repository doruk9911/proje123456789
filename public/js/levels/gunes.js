/* 1. Ünite · Bölüm 1 – Güneş Atölyesi: Işınların geliş açısı ve mevsimler */
(function () {
  'use strict';
  const RAD = Math.PI / 180;
  // e = Güneş'in öğle vakti ufuktan yüksekliği, sd = Güneş hangi yönde (1: güney/sağ, -1: kuzey/sol)
  const ROUNDS = [
    { name: '21 Haziran · Türkiye (40°K)', e: 73, sd: 1, ground: 'grass', sky: ['#3b8fe0', '#bfe6ff'] },
    { name: '21 Aralık · Türkiye (40°K)', e: 27, sd: 1, ground: 'snowdirt', sky: ['#8ea6bf', '#e6eef6'] },
    { name: '21 Mart · Türkiye (40°K)', e: 50, sd: 1, ground: 'grass', sky: ['#5aa0e6', '#d2ecff'] },
    { name: '21 Haziran · Avustralya (40°G)', e: 27, sd: -1, ground: 'grass', sky: ['#8ea6bf', '#e6eef6'] },
  ];
  const INTRO = [
    'Güneş paneli atölyesine hoş geldin! ☀️ Panelin eğimini <b>◀ ▶</b> ile değiştir. Işınlar panele <b>ne kadar dik</b> gelirse enerji o kadar yüksek olur. Enerji <b>%98</b>\'in üstündeyken <b>Kilitle</b>.',
    'Şimdi <b>Aralık</b>. Güneş\'in gökyüzündeki yüksekliğine dikkat et, bu sefer panel nasıl durmalı?',
    '<b>Mart</b> ayı: Güneş yaz ile kış arasında bir yerde. Tahmin edebilir misin?',
    'Son görev <b>Güney Yarım Küre</b>! Avustralya\'da Haziran ayı... Güneş bu sefer hangi yönde, ne kadar yüksekte? Panel de ona dönük olmalı.',
  ];
  const WIN = [
    'Harika! 🎉 Yazın Güneş yüksekte olduğu için ışınlar yere <b>dike yakın</b> gelir. Işık küçük bir alana toplanır, yüzey <b>daha çok ısınır</b>.',
    'Tam isabet! 🎉 Kışın Güneş alçaktır, ışınlar <b>eğik</b> gelir. Aynı ışık <b>geniş bir alana yayılır</b>, birim yüzey az ısınır. Bu yüzden kış soğuktur.',
    'Güzel! 🎉 İlkbahar ve sonbaharda Güneş ışınları yaz ile kış arasında bir açıyla gelir; mevsimler de ılıktır.',
    'Müthiş! 🎉 Haziran\'da Güney Yarım Küre\'de <b>kıştır</b>: Güneş alçak ve kuzey yönünde. Aynı gün Türkiye\'de yaz olması mevsimlerin yarım kürelere göre <b>ters</b> yaşandığını gösterir.',
  ];

  G.LEVELS.push({
    id: 'gunes',
    unit: 1,
    no: 1,
    title: 'Güneş Atölyesi',
    topic: 'Işınların Geliş Açısı',
    emoji: '☀️',
    tile: 'grass',
    desc: 'Güneş panelini mevsime göre ayarla, ışınların açısını keşfet.',
    card: {
      title: 'Dik Gelen Işık Daha Çok Isıtır',
      text: 'Güneş ışınlarının yere geliş açısı mevsimlere göre değişir. <b>Yazın</b> ışınlar yere daha <b>dik</b> gelir: ışık küçük alana toplanır, yer daha çok ısınır. <b>Kışın</b> ışınlar <b>eğik</b> gelir: aynı ışık geniş alana yayılır, yer az ısınır.<br>Aynı anda iki yarım kürede mevsimler <b>zıttır</b>.',
    },
    create() {
      const s = { r: 0, t: 10, state: 'adjust', fails: 0, scores: [], time: 0 };
      const RD = () => ROUNDS[s.r];
      const energy = () => Math.max(0, Math.sin((s.t + RD().e) * RAD));
      const ui = G.ui;
      ui.clear();
      const gA = ui.group('📐 Panel eğimi (← → tuşları da olur)');
      ui.hold(gA, '◀ Yatır', 'ArrowLeft');
      const tiltEl = ui.span(gA, '10°');
      ui.hold(gA, 'Dikleştir ▶', 'ArrowRight');
      const gB = ui.group('📏 Ölçüm (Enter)');
      ui.btn(gB, '🔒 Kilitle', lock, 'big go');

      function refresh() {
        const rd = RD();
        G.hudInfo(`🎯 Görev ${s.r + 1}/${ROUNDS.length}: <b>${rd.name}</b> · Güneş yüksekliği <b>${rd.e}°</b> · ❌ Hata: <b>${s.fails}</b>`);
      }
      refresh();
      G.say(INTRO[0]);

      function lock() {
        if (s.state !== 'adjust') return;
        const en = energy();
        if (en >= 0.98) {
          s.state = 'win';
          G.sfx.ok();
          G.burst(480, 400, 40, ['#ffd84a', '#fff', '#ff9f43'], { speed: 220 });
          s.scores.push(Math.max(100, 250 - 60 * s.fails));
          G.say(WIN[s.r]);
          G.later(() => {
            s.r++;
            s.fails = 0;
            if (s.r >= ROUNDS.length) { G.finish(s.scores.reduce((a, b) => a + b, 0)); return; }
            s.state = 'adjust';
            s.t = 10;
            refresh();
            G.say(INTRO[s.r]);
          }, 4200);
        } else {
          s.state = 'fail';
          s.fails++;
          G.sfx.fail();
          const best = 90 - RD().e;
          G.say(`Enerji sadece <b>%${Math.round(en * 100)}</b>. Işınlar panele dik gelmiyor. ${s.t < best ? 'Paneli biraz <b>daha dik</b> tut.' : 'Paneli biraz <b>daha yatık</b> tut.'} 🔧`);
          refresh();
          G.later(() => { s.state = 'adjust'; }, 1800);
        }
      }

      return {
        onKey(code) { if (code === 'Enter') lock(); },
        update(dt) {
          s.time += dt;
          if (s.state === 'adjust') {
            if (G.down('ArrowRight', 'KeyD')) s.t += 40 * dt;
            if (G.down('ArrowLeft', 'KeyA')) s.t -= 40 * dt;
            s.t = Math.max(0, Math.min(90, s.t));
          }
          tiltEl.textContent = Math.round(s.t) + '°';
        },
        draw(c) {
          const rd = RD();
          const sd = rd.sd;
          G.sky(c, rd.sky[0], rd.sky[1]);
          G.clouds(c, 60, 3, 5);
          // zemin
          const gy = 440;
          for (let x = 0; x < G.W; x += 20) {
            G.tile(c, rd.ground, x, gy, 20);
            for (let y = gy + 20; y < G.H; y += 20) G.tile(c, 'dirt', x, y, 20);
          }
          // Güneş
          const sx = 480 + sd * 330 * Math.cos(rd.e * RAD);
          const sy = 430 - 330 * Math.sin(rd.e * RAD);
          c.fillStyle = 'rgba(255,230,90,0.25)';
          c.fillRect(sx - 54, sy - 54, 108, 108);
          c.fillStyle = '#ffd84a';
          c.fillRect(sx - 36, sy - 36, 72, 72);
          c.fillStyle = '#fff3a8';
          c.fillRect(sx - 24, sy - 24, 48, 48);
          // panel
          const t = s.t * RAD;
          const d = { x: -sd * Math.cos(t), y: -Math.sin(t) };
          const sv = { x: sd * Math.cos(rd.e * RAD), y: -Math.sin(rd.e * RAD) };
          const piv = { x: 480, y: gy };
          const en = energy();
          // ışınlar
          c.strokeStyle = 'rgba(255,230,80,0.6)';
          c.lineWidth = 3;
          for (let i = 0; i < 7; i++) {
            const p = { x: piv.x + d.x * (15 + i * 18), y: piv.y + d.y * (15 + i * 18) };
            c.beginPath();
            c.moveTo(p.x + sv.x * 250, p.y + sv.y * 250);
            c.lineTo(p.x, p.y);
            c.stroke();
          }
          c.lineCap = 'round';
          c.strokeStyle = '#1f3f7a';
          c.lineWidth = 14;
          c.beginPath(); c.moveTo(piv.x, piv.y); c.lineTo(piv.x + d.x * 140, piv.y + d.y * 140); c.stroke();
          c.strokeStyle = `rgb(${Math.round(70 + 120 * en)},${Math.round(120 + 100 * en)},255)`;
          c.lineWidth = 8;
          c.beginPath(); c.moveTo(piv.x, piv.y); c.lineTo(piv.x + d.x * 140, piv.y + d.y * 140); c.stroke();
          c.lineCap = 'butt';
          c.fillStyle = '#444';
          c.fillRect(piv.x - 10, gy - 8, 20, 10);
          // ışık yayılımı paneli
          G.panel(c, 14, 14, 250, 150);
          G.text(c, 'Işık demeti yere düşünce', 139, 36, { size: 13, align: 'center', color: '#ffd84a' });
          const spread = 1 / Math.sin(rd.e * RAD);
          c.fillStyle = '#ffd84a';
          c.fillRect(30, 50, 45, 10);
          G.text(c, 'demet', 84, 60, { size: 12, bold: false });
          c.fillStyle = '#ff9f43';
          c.fillRect(30, 80, 45 * spread, 14);
          G.text(c, `yere yayılan alan: ${G.fmt(spread, 1)} kat`, 30, 118, { size: 13 });
          G.text(c, spread > 1.6 ? 'Işık yayıldı → az ısınır' : 'Işık toplandı → çok ısınır', 30, 140, { size: 13, color: spread > 1.6 ? '#9fd8ef' : '#ff9f43' });
          // enerji
          G.panel(c, 720, 14, 226, 92);
          G.text(c, '⚡ Panel enerjisi', 833, 36, { size: 14, align: 'center', color: '#ffd84a' });
          G.bar(c, 736, 50, 194, 20, en, en >= 0.98 ? '#3ddc5f' : '#f39c12');
          c.fillStyle = '#fff';
          c.fillRect(736 + 194 * 0.98 - 1, 46, 3, 28);
          G.text(c, `%${Math.round(en * 100)}`, 833, 98, { size: 16, align: 'center' });
          if (s.state === 'win') G.text(c, 'DOĞRU!', 480, 210, { size: 44, align: 'center', color: '#8dff9a' });
        },
      };
    },
  });
})();

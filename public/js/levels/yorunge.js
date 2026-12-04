/* 1. Ünite · Bölüm 2 – Yörünge Yolculuğu: Dünya'nın eksen eğikliği ve mevsimler */
(function () {
  'use strict';
  const RAD = Math.PI / 180;
  const TILT = 23.44;
  const CX = 440, CY = 290, RX = 280, RY = 100;
  const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const MLEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const SEAS = ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'];
  const dist = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; };
  const decl = (a) => TILT * Math.sin(a * RAD);
  const seasonN = (a) => SEAS[Math.floor((((a % 360) + 360) % 360) / 90)];
  const seasonS = (a) => SEAS[(Math.floor((((a % 360) + 360) % 360) / 90) + 2) % 4];
  const dayLen = (lat, a) => {
    const x = Math.max(-1, Math.min(1, -Math.tan(lat * RAD) * Math.tan(decl(a) * RAD)));
    return (2 / 15) * Math.acos(x) / RAD;
  };
  const dateOf = (a) => {
    let doy = Math.round((79 + (a / 360) * 365) % 365); // 21 Mart = 79. gün
    let m = 0;
    while (doy >= MLEN[m]) { doy -= MLEN[m]; m++; }
    return `${doy + 1} ${MONTHS[m]}`;
  };
  const posOf = (a) => ({ x: CX + RX * Math.sin(a * RAD), y: CY + RY * Math.cos(a * RAD) });

  const ROUNDS = [
    {
      goal: 'Kuzey Yarım Küre\'de <b>yaz başlasın</b> (en uzun gündüz).',
      ok: (a) => dist(a, 90) <= 10,
      win: 'Kuzey Kutbu Güneş\'e doğru eğik. Işınlar Kuzey\'e daha dik gelir, gündüzler uzar → <b>yaz</b>. Aynı anda Güney\'de gündüz kısa, ışınlar eğik → <b>kış</b>.',
    },
    {
      goal: 'Güney Yarım Küre\'de <b>yaz başlasın</b>. Dünya\'yı yörüngenin öbür tarafına götür!',
      ok: (a) => dist(a, 270) <= 10,
      win: 'Eksen hep aynı yöne eğik kalır ama Dünya yörüngenin öbür tarafına geçince <b>Güney Kutbu</b> Güneş\'e dönük olur. Şimdi Güney\'de yaz, Kuzey\'de kış!',
    },
    {
      goal: '<b>Gece ile gündüzün eşit</b> olduğu bir konuma git (iki yarım kürede de 12 saat).',
      ok: (a) => dist(a, 0) <= 8 || dist(a, 180) <= 8,
      win: 'Bu konumlara <b>ekinoks</b> denir (21 Mart ve 23 Eylül). Eksen ne Güneş\'e yaklaşıyor ne uzaklaşıyor; ışınlar Ekvator\'a dik gelir, iki yarım küre eşit aydınlanır.',
    },
    {
      goal: 'Kuzey\'de <b>sonbahar</b>, aynı anda Güney\'de <b>ilkbahar</b> olsun.',
      ok: (a) => a >= 185 && a <= 265,
      win: 'Yarım küreler mevsimleri hep <b>zıt</b> yaşar. Türkiye\'de sonbahar olurken Avustralya\'da ilkbahar olması bu yüzdendir.',
    },
  ];

  G.LEVELS.push({
    id: 'yorunge',
    unit: 1,
    no: 2,
    title: 'Yörünge Yolculuğu',
    topic: 'Eksen Eğikliği ve Mevsimler',
    emoji: '🌍',
    tile: 'dirt',
    desc: 'Dünya\'yı Güneş etrafında gezdir, mevsimlerin nasıl oluştuğunu keşfet.',
    card: {
      title: 'Mevsimlerin Sebebi: Eğik Eksen',
      text: 'Dünya\'nın ekseni yörünge düzlemine göre yaklaşık <b>23,5°</b> eğiktir ve yörüngede hep <b>aynı yöne</b> bakar. Dünya Güneş etrafında dönerken bir yarım küre Güneş\'e yönelir (<b>yaz</b>), diğeri uzaklaşır (<b>kış</b>).<br>Dünya\'nın Güneş\'e yakın ya da uzak olması mevsimlerin sebebi <b>değildir</b>.<br>21 Haziran Kuzey\'de yaz başlangıcı, 22 Aralık kış başlangıcıdır. 21 Mart ve 23 Eylül\'de gece-gündüz eşittir.',
    },
    create() {
      const s = { r: 0, a: 40, state: 'play', fails: 0, scores: [], t: 0 };
      const stars = [];
      const rr = G.rng(11);
      for (let i = 0; i < 70; i++) stars.push([rr() * G.W, rr() * G.H, rr() < 0.2 ? 3 : 2]);
      const RD = () => ROUNDS[s.r];
      const ui = G.ui;
      ui.clear();
      const gA = ui.group('🚀 Dünya\'yı yörüngede gezdir (← → tuşları da olur)');
      ui.hold(gA, '◀ Geri', 'ArrowLeft');
      ui.hold(gA, 'İleri ▶', 'ArrowRight', 'go');
      const gB = ui.group('📍 Konum (Enter)');
      ui.btn(gB, 'Konumu Onayla ▶', check, 'big');

      function refresh() {
        G.hudInfo(`🎯 Görev ${s.r + 1}/${ROUNDS.length} · ❌ Hata: <b>${s.fails}</b>`);
      }
      refresh();
      G.say('Dünya\'yı <b>◀ ▶</b> ile yörüngesinde gezdir ve sağdaki panelden iki yarım küreyi izle. Eksenin hep <b>aynı yöne</b> eğik kaldığına dikkat et! 🌍<br>Görevin: ' + RD().goal);

      function check() {
        if (s.state !== 'play') return;
        if (RD().ok(s.a)) {
          s.state = 'win';
          G.sfx.ok();
          const p = posOf(s.a);
          G.burst(p.x, p.y, 40, ['#3aa0ff', '#2ecc71', '#fff', '#ffd84a'], { speed: 200 });
          s.scores.push(Math.max(100, 250 - 60 * s.fails));
          G.say('Doğru konum! 🎉 ' + RD().win);
          G.later(() => {
            s.r++;
            s.fails = 0;
            if (s.r >= ROUNDS.length) { G.finish(s.scores.reduce((a, b) => a + b, 0)); return; }
            s.state = 'play';
            refresh();
            G.say('Yeni görev: ' + RD().goal);
          }, 5200);
        } else {
          s.fails++;
          G.sfx.fail();
          G.say(`Burada Kuzey Yarım Küre\'de <b>${seasonN(s.a)}</b>, Güney\'de <b>${seasonS(s.a)}</b> var (${dateOf(s.a)}). Görev: ${RD().goal} Dünya\'yı biraz gezdirmeyi dene.`);
          refresh();
        }
      }

      function drawEarth(c, x, y) {
        const sunAng = Math.atan2(CY - y, CX - x);
        const R = 30;
        c.fillStyle = '#0f2a57';
        c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fill();
        c.save();
        c.beginPath();
        c.arc(x, y, R, sunAng - Math.PI / 2, sunAng + Math.PI / 2);
        c.closePath();
        c.clip();
        c.fillStyle = '#3f9be8';
        c.fillRect(x - R, y - R, R * 2, R * 2);
        c.fillStyle = '#4fae45';
        c.fillRect(x - 18, y - 14, 14, 10);
        c.fillRect(x + 2, y + 2, 16, 12);
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,0.55)';
        c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(x, y, R, R * 0.28, -TILT * RAD, 0, Math.PI * 2); c.stroke();
        // eksen
        const nx = x - Math.sin(TILT * RAD) * 50, ny = y - Math.cos(TILT * RAD) * 50;
        const sx2 = x + Math.sin(TILT * RAD) * 50, sy2 = y + Math.cos(TILT * RAD) * 50;
        c.strokeStyle = '#ffd84a';
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(nx, ny); c.lineTo(sx2, sy2); c.stroke();
        G.text(c, 'K', nx - 8, ny - 4, { size: 14, color: '#ffd84a' });
        G.text(c, 'G', sx2 + 8, sy2 + 14, { size: 14, color: '#ffd84a' });
      }
      function drawSun(c) {
        c.fillStyle = 'rgba(255,200,60,0.25)';
        c.fillRect(CX - 52, CY - 52, 104, 104);
        c.fillStyle = '#ffd84a';
        c.fillRect(CX - 36, CY - 36, 72, 72);
        c.fillStyle = '#fff3a8';
        c.fillRect(CX - 24, CY - 24, 48, 48);
      }

      return {
        onKey(code) { if (code === 'Enter') check(); },
        update(dt) {
          s.t += dt;
          if (s.state === 'play') {
            if (G.down('ArrowRight', 'KeyD')) s.a += 55 * dt;
            if (G.down('ArrowLeft', 'KeyA')) s.a -= 55 * dt;
            s.a = ((s.a % 360) + 360) % 360;
          }
        },
        draw(c) {
          c.fillStyle = '#0b1026';
          c.fillRect(0, 0, G.W, G.H);
          c.fillStyle = '#fff';
          stars.forEach((st) => c.fillRect(st[0], st[1], st[2], st[2]));
          // yörünge
          c.strokeStyle = 'rgba(255,255,255,0.35)';
          c.lineWidth = 2;
          c.setLineDash([8, 8]);
          c.beginPath(); c.ellipse(CX, CY, RX, RY, 0, 0, Math.PI * 2); c.stroke();
          c.setLineDash([]);
          [[0, '21 Mart'], [90, '21 Haziran'], [180, '23 Eylül'], [270, '22 Aralık']].forEach(([a, lbl]) => {
            const p = posOf(a);
            c.fillStyle = dist(a, s.a) <= 8 ? '#ffd84a' : '#889';
            c.fillRect(p.x - 4, p.y - 4, 8, 8);
            const off = a === 180 ? -48 : 56;
            G.text(c, lbl, p.x, p.y + off, { size: 12, align: 'center', color: '#bcd', bold: false });
          });
          const p = posOf(s.a);
          if (p.y < CY) { drawEarth(c, p.x, p.y); drawSun(c); } else { drawSun(c); drawEarth(c, p.x, p.y); }
          // bilgi paneli
          const dN = dayLen(40, s.a), dS = dayLen(-40, s.a);
          const dl = decl(s.a);
          G.panel(c, 735, 14, 211, 262);
          G.text(c, 'Bugün: ' + dateOf(s.a), 840, 38, { size: 15, align: 'center', color: '#ffd84a' });
          G.text(c, '🌍 Kuzey Yarım Küre', 750, 66, { size: 13, color: '#9fd8ef' });
          G.text(c, seasonN(s.a), 750, 88, { size: 20 });
          G.text(c, `Gündüz (40°K): ${G.fmt(dN, 1)} sa`, 750, 108, { size: 13, bold: false });
          G.text(c, '🌏 Güney Yarım Küre', 750, 142, { size: 13, color: '#9fd8ef' });
          G.text(c, seasonS(s.a), 750, 164, { size: 20 });
          G.text(c, `Gündüz (40°G): ${G.fmt(dS, 1)} sa`, 750, 184, { size: 13, bold: false });
          G.text(c, '☀️ Işınlar en dik geliyor:', 750, 220, { size: 12, color: '#ccc', bold: false });
          G.text(c, `${G.fmt(Math.abs(dl), 1)}° ${Math.abs(dl) < 0.5 ? 'Ekvator' : dl > 0 ? 'Kuzey' : 'Güney'} enlemi`, 750, 242, { size: 15 });
          // görev
          G.panel(c, 14, 468, 706, 58, 0.8);
          const goal = RD().goal.replace(/<\/?b>/g, '');
          G.text(c, '🎯 ' + goal, 28, 504, { size: 16, color: s.state === 'win' ? '#8dff9a' : '#fff' });
        },
      };
    },
  });
})();

/* 1. Ünite · Bölüm 3 – İklim Çiftliği: İklimi etkileyen faktörler (enlem, yükselti, denize yakınlık) */
(function () {
  'use strict';
  const T0 = (lat) => 27 - 0.0035 * lat * lat - 0.1 * lat; // enlemin ortalama sıcaklığa etkisi
  function calc(s) {
    const T = T0(s.lat) - (6.5 * s.alt) / 1000; // her 1000 m'de yaklaşık 6,5 °C düşer
    const A = s.coast ? 4 + 0.1 * s.lat : 9 + 0.2 * s.lat; // denizden uzaklaşınca yaz-kış farkı artar
    return { T, win: T - A, sum: T + A };
  }
  const CROPS = [
    { emoji: '🍌', name: 'Muz', need: 'Kış ≥ 15°C · Yaz ≥ 22°C', w: [15, 60], s: [22, 60], lat: null },
    { emoji: '🍊', name: 'Portakal', need: 'Kış ≥ 5°C · Yaz ≥ 22°C', w: [5, 60], s: [22, 60], lat: null },
    { emoji: '🥔', name: 'Patates', need: 'Yaz 14–22°C · Kış ≥ -8°C', w: [-8, 60], s: [14, 22], lat: 10 },
    { emoji: '🌾', name: 'Buğday', need: 'Kış ≤ 6°C · Yaz ≥ 18°C', w: [-12, 6], s: [18, 60], lat: 40 },
  ];
  const INTRO = [
    'Çiftlik için doğru yeri bul! 🌱 <b>Enlemi</b>, <b>yüksekliği</b> ve <b>deniz yakınlığını</b> değiştir. Sağdaki grafikte <b>kış</b> ve <b>yaz</b> sıcaklıklarının bitkinin ihtiyacı olan <b>yeşil banda</b> girmesi gerek. Hazır olunca <b>Ek!</b>',
    'Şimdi <b>portakal</b>. Muzdan daha az sıcak ister. Hangi enlemlerde yetişir?',
    'Patates serin sever ama enlem <b>10°\'ye kilitli</b>, yani Ekvator\'a yakınsın! 🥔 Sıcaklığı başka bir şeyle düşürebilir misin?',
    'Son görev <b>buğday</b>, enlem <b>40°</b>\'de. Buğday kışın soğuk, yazın sıcak ister. Deniz kenarı mı, iç kesim mi?',
  ];
  const WIN = [
    'Muz yıl boyu sıcak ister; Ekvator\'a yakın, alçak yerlerde olur. 🍌 Ekvator\'a yaklaştıkça Güneş ışınları dike yakın geldiği için sıcaklık <b>artar</b>.',
    'Portakal ılıman kışlı, sıcak yazlı <b>Akdeniz iklimi</b> sever. 🍊 Orta enlemlerde, denize yakın yerlerde kış donmaz.',
    'Yükseldikçe sıcaklık her 1000 m\'de yaklaşık <b>6,5°C</b> azalır! 🏔️ Ekvator\'a yakın olsan bile yüksek yerlerde patates yetişir.',
    'İç kesimlerde deniz ılıtamadığı için kışlar soğuk, yazlar sıcak olur: <b>karasal iklim</b>. 🌾 Denize yakın yerlerde yaz-kış farkı azdır.',
  ];

  G.LEVELS.push({
    id: 'iklim',
    unit: 1,
    no: 3,
    title: 'İklim Çiftliği',
    topic: 'İklimi Etkileyen Faktörler',
    emoji: '🌾',
    tile: 'grass',
    desc: 'Enlem, yükselti ve denize yakınlığı ayarlayıp bitkiye uygun iklimi bul.',
    card: {
      title: 'İklimi Belirleyen Faktörler',
      text: '<b>Hava durumu</b> kısa süreli, <b>iklim</b> uzun yıllık ortalama hava olaylarıdır.<br>İklimi etkileyen başlıca faktörler: <b>enlem</b> (Ekvator\'dan kutuplara sıcaklık azalır), <b>yükselti</b> (her 1000 m\'de ≈ 6,5°C düşer), <b>denize yakınlık</b> (kıyıda yaz-kış farkı azdır, iç kesimde fazladır), yer şekilleri ve akıntılar.',
    },
    create() {
      const s = { r: 0, lat: 20, alt: 0, coast: true, state: 'play', fails: 0, scores: [], t: 0 };
      const CR = () => CROPS[s.r];
      const ui = G.ui;
      ui.clear();
      const gA = ui.group('🧭 Enlem (Ekvator 0° → Kutup 80°)');
      const bLm = ui.btn(gA, '−', () => { setLat(s.lat - 10); }, 'sq');
      const latEl = ui.span(gA, '');
      const bLp = ui.btn(gA, '+', () => { setLat(s.lat + 10); }, 'sq');
      const gB = ui.group('⛰️ Yükselti');
      ui.btn(gB, '−', () => { s.alt = Math.max(0, s.alt - 500); upd(); }, 'sq');
      const altEl = ui.span(gB, '');
      ui.btn(gB, '+', () => { s.alt = Math.min(4000, s.alt + 500); upd(); }, 'sq');
      const gC = ui.group('🌊 Konum');
      ui.btn(gC, '🏖️ Kıyı', () => { s.coast = true; upd(); });
      ui.btn(gC, '🏜️ İç kesim', () => { s.coast = false; upd(); });
      const gD = ui.group('🌱 Ekim (Enter)');
      ui.btn(gD, 'Ek! ▶', plant, 'big go');

      function setLat(v) {
        if (CR().lat !== null) return;
        s.lat = Math.max(0, Math.min(80, v));
        upd();
      }
      function upd() {
        if (CR().lat !== null) s.lat = CR().lat;
        latEl.textContent = s.lat + '°' + (CR().lat !== null ? ' 🔒' : '');
        altEl.textContent = s.alt + ' m';
        bLm.disabled = bLp.disabled = CR().lat !== null;
        bLm.style.opacity = bLp.style.opacity = CR().lat !== null ? 0.4 : 1;
        const c = calc(s);
        G.hudInfo(`${CR().emoji} <b>${CR().name}</b> (${s.r + 1}/${CROPS.length}) · ${CR().need} · Şu an: kış <b>${G.fmt(c.win, 0)}°</b>, yaz <b>${G.fmt(c.sum, 0)}°</b> · ❌ <b>${s.fails}</b>`);
      }
      upd();
      G.say(INTRO[0]);

      function reasons() {
        const k = CR(), c = calc(s), out = [];
        if (c.win < k.w[0]) out.push(`Kışın ${G.fmt(c.win, 0)}°C'ye düşüyor, bitki için fazla soğuk. Ekvator'a yaklaş, alçağa in ya da kıyıya git.`);
        if (c.win > k.w[1]) out.push(`Kışlar fazla ılık (${G.fmt(c.win, 0)}°C). Bu bitki soğuk bir dönem ister: daha yükseğe çık, kutba yaklaş ya da iç kesime git.`);
        if (c.sum < k.s[0]) out.push(`Yazın sadece ${G.fmt(c.sum, 0)}°C, yeterince sıcak değil. Enlemi azalt, alçağa in ya da iç kesime git (yaz sıcaklığı artar).`);
        if (c.sum > k.s[1]) out.push(`Yazlar çok sıcak (${G.fmt(c.sum, 0)}°C). Daha yükseğe çık, kutba yaklaş ya da kıyıya git.`);
        return out;
      }
      function plant() {
        if (s.state !== 'play') return;
        const k = CR(), c = calc(s);
        if (c.win >= k.w[0] && c.win <= k.w[1] && c.sum >= k.s[0] && c.sum <= k.s[1]) {
          s.state = 'win';
          G.sfx.ok();
          G.burst(400, 300, 40, ['#2ecc71', '#f1c40f', '#fff'], { speed: 200 });
          s.scores.push(Math.max(100, 250 - 60 * s.fails));
          G.say('Bitki yetişti! 🎉 ' + WIN[s.r]);
          G.later(() => {
            s.r++;
            s.fails = 0;
            if (s.r >= CROPS.length) { G.finish(s.scores.reduce((a, b) => a + b, 0)); return; }
            s.state = 'play';
            s.alt = 0;
            upd();
            G.say(INTRO[s.r]);
          }, 4800);
        } else {
          s.fails++;
          G.sfx.fail();
          G.say('Bitki yetişmedi! 🥀 ' + reasons().join(' '));
          upd();
        }
      }

      const TOPH = (x) => {
        const h = (s.alt / 4000) * 260;
        return Math.max(0, h * (1 - Math.abs(x - 400) / 190));
      };

      return {
        onKey(code) { if (code === 'Enter') plant(); },
        update(dt) { s.t += dt; },
        draw(c) {
          const k = CR(), cc = calc(s);
          const hot = cc.T > 18, cold = cc.T < 3;
          G.sky(c, hot ? '#f2a83c' : cold ? '#8ea6bf' : '#4f8ed8', hot ? '#ffe9b0' : cold ? '#e6eef6' : '#d6ecff');
          G.clouds(c, 50, 3, 5);
          // Güneş
          const sunS = 22 + Math.max(0, 28 - s.lat * 0.3);
          c.fillStyle = '#ffd84a';
          c.fillRect(60, 40, sunS, sunS);
          // arazi
          const base = 440;
          for (let x = 0; x < 640; x += 20) {
            const qh = Math.round(TOPH(x + 10) / 20) * 20;
            const top = base - qh;
            const la = (qh / 260) * 4000;
            const topTile = cold || la > 3000 ? 'snow' : la > 2000 ? 'stone' : 'grass';
            if (s.coast && x < 160) continue;
            G.tile(c, topTile, x, top, 20);
            for (let y = top + 20; y < G.H; y += 20) G.tile(c, qh > 0 && la > 2000 ? 'stone' : 'dirt', x, y, 20);
          }
          if (s.coast) {
            c.fillStyle = '#2a6fd6';
            c.fillRect(0, base, 160, G.H - base);
            c.fillStyle = 'rgba(255,255,255,0.35)';
            for (let x = 0; x < 160; x += 40) c.fillRect(x + ((s.t * 20) % 40), base + 6, 16, 3);
            G.text(c, '🌊 Deniz', 80, base + 40, { size: 14, align: 'center' });
          }
          const cy = base - TOPH(400) - 6;
          G.text(c, k.emoji, 400, cy, { size: 44, align: 'center', shadow: false });
          // sol panel
          G.panel(c, 14, 100, 190, 84, 0.75);
          G.text(c, `Enlem: ${s.lat}°`, 26, 126, { size: 15 });
          G.text(c, `Yükselti: ${s.alt} m`, 26, 148, { size: 15 });
          G.text(c, s.coast ? 'Kıyı: yaz-kış farkı az' : 'İç kesim: fark çok', 26, 172, { size: 12, color: '#bfe3ff', bold: false });
          // grafik
          const gx = 660, gy = 14, gw = 286, gh = 310;
          G.panel(c, gx, gy, gw, gh, 0.8);
          G.text(c, `${k.emoji} ${k.name} için sıcaklık`, gx + gw / 2, gy + 24, { size: 14, align: 'center', color: '#ffd84a' });
          const y0 = gy + 50, y1 = gy + gh - 28; // sıcaklık -20..45
          const Y = (v) => y1 - ((Math.max(-20, Math.min(45, v)) + 20) / 65) * (y1 - y0);
          c.fillStyle = 'rgba(255,255,255,0.12)';
          for (let v = -20; v <= 40; v += 10) {
            c.fillRect(gx + 40, Y(v), gw - 54, 1);
            G.text(c, String(v), gx + 34, Y(v) + 4, { size: 10, align: 'right', bold: false, shadow: false });
          }
          const bars = [{ lbl: 'Kış', v: cc.win, band: k.w, x: gx + 70, col: '#4aa8ff' }, { lbl: 'Yaz', v: cc.sum, band: k.s, x: gx + 170, col: '#ff6b4a' }];
          bars.forEach((b) => {
            c.fillStyle = 'rgba(60,220,95,0.35)';
            c.fillRect(b.x - 12, Y(b.band[1]), 74, Y(b.band[0]) - Y(b.band[1]));
            c.strokeStyle = '#3ddc5f';
            c.lineWidth = 2;
            c.strokeRect(b.x - 12, Y(b.band[1]), 74, Y(b.band[0]) - Y(b.band[1]));
            const top = Y(Math.max(0, b.v)), bot = Y(Math.min(0, b.v));
            c.fillStyle = b.col;
            c.fillRect(b.x, Math.min(top, bot), 50, Math.max(2, Math.abs(bot - top)));
            G.text(c, `${G.fmt(b.v, 0)}°`, b.x + 25, Y(b.v) + (b.v >= 0 ? -6 : 16), { size: 14, align: 'center' });
            G.text(c, b.lbl, b.x + 25, y1 + 18, { size: 13, align: 'center' });
          });
          G.text(c, '▭ yeşil çerçeve = bitkinin istediği aralık', gx + gw / 2, gy + 44, { size: 10, align: 'center', color: '#9fe8ac', bold: false });
          // ihtiyaç
          G.panel(c, gx, 336, gw, 70, 0.8);
          G.text(c, 'İhtiyaç:', gx + 12, 360, { size: 13, color: '#ffd84a' });
          G.text(c, k.need, gx + 12, 384, { size: 14 });
          if (s.state === 'win') G.text(c, 'YETİŞTİ!', 340, 200, { size: 44, align: 'center', color: '#8dff9a' });
        },
      };
    },
  });
})();

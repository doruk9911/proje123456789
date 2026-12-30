/* DNA 4 – Kelebek Ormanı: Varyasyon, adaptasyon ve doğal seçilim (sanayi kelebekleri) */
(function () {
  'use strict';
  const GENS = 8, POP = 24, EAT = 12, GTIME = 14;
  const TRUNKS = [[40, 230], [330, 240], [640, 220]]; // x, genişlik
  const sooty = (gen) => gen >= 3; // 4. nesilden sonra fabrikalar

  G.LEVELS.push({
    id: 'secilim',
    unit: 'dna',
    no: 4,
    title: 'Kelebek Ormanı',
    topic: 'Adaptasyon ve Doğal Seçilim',
    emoji: '🦋',
    tile: 'log',
    desc: 'Aç bir kuş ol, gövdelerdeki güveleri yakala. Nesiller boyunca ne değişecek?',
    card: {
      title: 'Adaptasyon ve Doğal Seçilim',
      text: '<b>Varyasyon</b>: Aynı türün bireyleri arasındaki farklılıklardır (açık ve koyu renkli güveler gibi).<br><b>Adaptasyon</b>: Canlının yaşadığı ortamda <b>hayatta kalma ve üreme şansını artıran kalıtsal özellikler</b>dir. Örnekler: kutup ayısının beyaz kürkü ve kalın yağ tabakası, kaktüsün diken şeklindeki yaprakları, devenin hörgücü, çöl tilkisinin büyük kulakları, bukalemunun renk değiştirmesi.<br><b>Doğal seçilim</b>: Ortama uyum sağlayan bireyler daha çok hayatta kalır ve ürer. Özellikleri yavrularına geçer, nesiller boyunca bu özellik toplulukta <b>artar</b>.<br>İngiltere\'de sanayi devriminde ağaçlar isle kararınca koyu renkli güveler çoğaldı.',
    },
    create() {
      const s = { gen: 0, t: GTIME, eaten: 0, total: 0, moths: [], hist: [], state: 'intro', light: 20, dark: 4, miss: 0 };
      G.dbg = s; // test/hata ayıklama için
      function spawn() {
        s.moths = [];
        const r = Math.random;
        const cols = [];
        for (let i = 0; i < s.light; i++) cols.push(0);
        for (let i = 0; i < s.dark; i++) cols.push(1);
        for (const d of cols) {
          const T = TRUNKS[Math.floor(r() * 3)];
          s.moths.push({ d, x: T[0] + 20 + r() * (T[1] - 40), y: 40 + r() * 340, ph: r() * 6, alive: true, rot: (r() - 0.5) * 0.6 });
        }
        s.eaten = 0;
        s.t = GTIME;
        s.hist.push({ light: s.light, dark: s.dark, soot: sooty(s.gen) });
        refresh();
      }
      function refresh() {
        G.hudInfo(`🦋 Nesil ${s.gen + 1}/${GENS} · 🐦 Yakalanan: ${s.eaten}/${EAT} · ⏱️ ${Math.ceil(s.t)} · ⭐ Toplam: ${s.total}`);
      }
      function endGen() {
        s.state = 'between';
        const alive = s.moths.filter((m) => m.alive);
        const L = alive.filter((m) => !m.d).length, D = alive.length - L;
        // hayatta kalanlar ürer: yavrular anne-babasına benzer, küçük bir şansla farklı renk çıkar (varyasyon)
        let nl = 0, nd = 0;
        for (let i = 0; i < POP; i++) {
          let d = Math.random() * (L + D) < D ? 1 : 0;
          if (Math.random() < 0.05) d = 1 - d;
          d ? nd++ : nl++;
        }
        const msgs = [];
        msgs.push(`Nesil bitti. Hayatta kalan: <b>${L}</b> açık, <b>${D}</b> koyu güve. Hayatta kalanlar ürüyor... 🥚`);
        G.say(msgs.join(' '));
        G.later(() => {
          s.light = nl; s.dark = nd;
          s.gen++;
          if (s.gen >= GENS) {
            s.state = 'done';
            s.hist.push({ light: nl, dark: nd, soot: true });
            const first = s.hist[3], last = s.hist[s.hist.length - 1];
            G.say(`Bak grafiğe! 📊 Ağaçlar kararınca koyu güveler <b>gizlendi</b>, açıklar kolay yakalandı. Hayatta kalan koyular üredi ve koyu güve sayısı <b>${first.dark}</b>'ten <b>${last.dark}</b>'e çıktı. Ortama uyan özellik nesiller boyunca arttı: <b>doğal seçilim</b>!`);
            G.later(() => G.finish(Math.max(100, Math.min(1000, (1200 * s.total) / (EAT * GENS)) - s.miss * 3)), 7000);
            return;
          }
          if (s.gen === 3) G.say('🏭 Şehirde fabrikalar açıldı! Kurum ve is ağaç gövdelerini <b>kararttı</b>. Avlanmaya devam et, bakalım güve topluluğu nasıl değişecek?');
          else G.say(`${s.gen + 1}. nesil güveler gövdelerde! Avlan 🐦`);
          s.state = 'play';
          spawn();
        }, 3600);
      }
      const ui = G.ui;
      ui.clear();
      const g = ui.group('🐦 Sen bir kuşsun');
      ui.span(g, 'Ağaç gövdelerindeki güvelere tıkla. Her nesilde 12 güve yiyebilirsin.', 'cnote');
      G.say('Sen aç bir kuşsun! 🐦 Ağaç gövdelerinde <b>güveler</b> dinleniyor. Gördüğün güvelere tıklayıp yakala. Her nesilde <b>12</b> güve yiyebilirsin, süre <b>14 saniye</b>.');
      G.later(() => { s.state = 'play'; spawn(); }, 2500);
      refresh();

      return {
        onPointer(x, y) {
          if (s.state !== 'play') return;
          let best = null, bd = 20 * 20;
          for (const m of s.moths) {
            if (!m.alive) continue;
            const d = (m.x - x) ** 2 + (m.y - y) ** 2;
            if (d < bd) { bd = d; best = m; }
          }
          if (best) {
            best.alive = false;
            s.eaten++;
            s.total++;
            G.sfx.coin();
            G.burst(best.x, best.y, 10, best.d ? ['#2a2420', '#4a3f38'] : ['#efe8d6', '#cfc6b0'], { speed: 90 });
            refresh();
            if (s.eaten >= EAT) { G.say('Doydun! 🐦 Bu nesil için yeterli.'); endGen(); }
          } else { s.miss++; G.sfx.click(); }
        },
        update(dt) {
          if (s.state !== 'play') return;
          s.t -= dt;
          if (Math.ceil(s.t) !== s.lastT) { s.lastT = Math.ceil(s.t); refresh(); }
          if (s.t <= 0) { s.t = 0; G.say('Süre doldu ⏱️'); endGen(); }
        },
        draw(c) {
          const soot = s.state === 'intro' ? false : sooty(s.gen >= GENS ? GENS - 1 : s.gen);
          G.sky(c, soot ? '#6b6e73' : '#a6d8ff', soot ? '#9a9890' : '#e9f6ff');
          if (soot) {
            // fabrika bacaları
            c.fillStyle = '#3a3a3a';
            for (const x of [280, 590, 900]) { c.fillRect(x, 300, 26, 120); }
            c.fillStyle = 'rgba(40,40,40,0.35)';
            for (let i = 0; i < 6; i++) c.fillRect(((i * 170 + G.time * 12) % (G.W + 100)) - 80, 20 + (i % 3) * 30, 140, 30);
          }
          for (let x = 0; x < G.W; x += 30) G.tile(c, 'grass', x, 420, 30);
          for (let x = 0; x < G.W; x += 30) for (let y = 450; y < G.H; y += 30) G.tile(c, 'dirt', x, y, 30);
          // gövdeler (huş ağacı / isli gövde)
          for (const [tx, tw] of TRUNKS) {
            c.fillStyle = soot ? '#3d3935' : '#ece6d6';
            c.fillRect(tx, 0, tw, 420);
            const r = G.rng(tx + 7);
            for (let i = 0; i < 120; i++) {
              const v = r();
              c.fillStyle = soot ? (v < 0.5 ? '#2a2623' : '#4d4843') : v < 0.3 ? '#2b2b2b' : v < 0.7 ? '#cfc8b5' : '#fbf8ef';
              c.fillRect(tx + r() * (tw - 16), r() * 410, 6 + r() * 22, 3 + r() * 5);
            }
          }
          // güveler
          for (const m of s.moths) {
            if (!m.alive) continue;
            const flap = Math.sin(G.time * 1.3 + m.ph) > 0.97 ? 0.6 : 1;
            c.save();
            c.translate(m.x, m.y);
            c.rotate(m.rot);
            const base = m.d ? (soot ? '#3a3531' : '#2b2622') : soot ? '#e4dccb' : '#e9e2cf';
            const spot = m.d ? '#4d4540' : '#3b3b3b';
            c.fillStyle = base;
            c.fillRect(-14 * flap, -6, 13 * flap, 13);
            c.fillRect(1, -6, 13 * flap, 13);
            c.fillStyle = spot;
            c.fillRect(-9 * flap, -2, 3, 3);
            c.fillRect(6, 1, 3, 3);
            c.fillStyle = m.d ? '#1d1a18' : '#8a7f6a';
            c.fillRect(-1, -8, 2, 16);
            c.restore();
          }
          // nesil grafiği
          const gx = 885, gy = 12, gw = 66, gh = 400;
          G.panel(c, gx - 6, gy, gw + 12, gh);
          G.text(c, 'Topluluk', gx + gw / 2, gy + 18, { size: 11, align: 'center', color: '#ffd84a' });
          s.hist.forEach((h, i) => {
            const y = gy + 30 + i * 40;
            const tot = h.light + h.dark || 1;
            c.fillStyle = h.soot ? '#555' : '#9fd8ef';
            c.fillRect(gx, y, 4, 30);
            c.fillStyle = '#e9e2cf';
            c.fillRect(gx + 6, y + 4, (gw - 8) * (h.light / tot), 11);
            c.fillStyle = '#7a6a5e';
            c.fillRect(gx + 6, y + 16, (gw - 8) * (h.dark / tot), 11);
            c.strokeStyle = 'rgba(255,255,255,0.5)';
            c.lineWidth = 1;
            c.strokeRect(gx + 6, y + 16, gw - 8, 11);
            G.text(c, `${i + 1}`, gx - 2, y + 38, { size: 9, bold: false });
          });
          c.fillStyle = '#e9e2cf'; c.fillRect(gx, gy + gh - 30, 10, 8);
          G.text(c, 'açık', gx + 14, gy + gh - 22, { size: 10, bold: false });
          c.fillStyle = '#7a6a5e'; c.fillRect(gx, gy + gh - 16, 10, 8);
          G.text(c, 'koyu', gx + 14, gy + gh - 8, { size: 10, bold: false });
        },
      };
    },
  });
})();

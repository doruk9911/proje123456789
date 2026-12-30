/* Madde 2 – Dönüşüm Atölyesi: Fiziksel ve kimyasal değişimler */
(function () {
  'use strict';
  // Malzemeler ve makineler
  const ITEMS = {
    odun: { n: 'Odun', ic: '🪵', p: ['#8b5a2b', 'blk'] },
    buz: { n: 'Buz', ic: '🧊', p: ['#9fd8ef', 'h2o'] },
    su: { n: 'Su', ic: '💧', p: ['#3aa0ff', 'h2o'] },
    seker: { n: 'Şeker', ic: '🍬', p: ['#ffffff', 'sug'] },
    civi: { n: 'Demir çivi', ic: '🔩', p: ['#b8c2cc', 'fe'] },
    yumurta: { n: 'Yumurta', ic: '🥚', p: ['#f7e7b4', 'pro'] },
    kagit: { n: 'Kâğıt', ic: '📄', p: ['#f4f4f4', 'blk'] },
    mum: { n: 'Mum', ic: '🕯️', p: ['#f6d6a8', 'wax'] },
  };
  const MACH = [
    { id: 'kes', n: 'Kesici', ic: '🪚' },
    { id: 'isit', n: 'Ocak', ic: '♨️' },
    { id: 'yak', n: 'Ateş', ic: '🔥' },
    { id: 'karis', n: 'Su + karıştır', ic: '🥄' },
    { id: 'nem', n: 'Nem odası', ic: '🌧️' },
    { id: 'dondur', n: 'Dondurucu', ic: '❄️' },
  ];
  // [girdi, makine] → ürün.  k: kimyasal mı
  const RECIPES = {
    'odun|kes': { out: 'Talaş', ic: '🪵', k: false, why: 'Odun küçük parçalara ayrıldı, ama hâlâ odun. Molekülleri aynı.' },
    'odun|yak': { out: 'Kül ve duman', ic: '💨', k: true, why: 'Odun oksijenle tepkimeye girdi: kül, karbondioksit ve su buharı oluştu. Yeni maddeler!' },
    'buz|isit': { out: 'Su', ic: '💧', k: false, why: 'Buz eridi (hal değişimi). Moleküller hâlâ H₂O, sadece daha serbest hareket ediyor.' },
    'su|isit': { out: 'Su buharı', ic: '♨️', k: false, why: 'Su buharlaştı. Buhar da H₂O, sadece moleküller çok uzaklaştı.' },
    'su|dondur': { out: 'Buz', ic: '🧊', k: false, why: 'Su dondu. Moleküller H₂O olarak kaldı, sadece düzenli dizildi.' },
    'seker|karis': { out: 'Şekerli su', ic: '🥤', k: false, why: 'Şeker suda çözündü. Şeker molekülleri hâlâ orada; su buharlaşınca şeker geri kalır.' },
    'seker|isit': { out: 'Karamel', ic: '🍮', k: true, why: 'Şeker ısınınca karamelleşti: rengi, kokusu, tadı değişti. Yeni maddeler oluştu!' },
    'civi|nem': { out: 'Paslı çivi', ic: '🟫', k: true, why: 'Demir, nemli havadaki oksijenle tepkimeye girdi: pas (demir oksit) oluştu.' },
    'civi|kes': { out: 'Demir parçaları', ic: '🔩', k: false, why: 'Çivi küçük parçalara ayrıldı, hâlâ demir.' },
    'yumurta|isit': { out: 'Haşlanmış yumurta', ic: '🍳', k: true, why: 'Pişince yumurtanın proteinlerinin yapısı değişti. Geri çiğ yumurta olmaz!' },
    'kagit|kes': { out: 'Kâğıt parçaları', ic: '✂️', k: false, why: 'Kâğıt parçalandı ama hâlâ kâğıt.' },
    'kagit|yak': { out: 'Kül', ic: '⚫', k: true, why: 'Kâğıt yandı: kül ve gazlar oluştu, yeni maddeler.' },
    'mum|isit': { out: 'Erimiş mum', ic: '🫗', k: false, why: 'Mum eridi. Soğuyunca yine katı mum olur, madde aynı.' },
    'mum|yak': { out: 'Yanan mum', ic: '🕯️', k: true, why: 'Mumun fitili yanınca mum oksijenle tepkimeye girer, karbondioksit ve su buharı oluşur.' },
  };
  const ORDERS = [
    ['Talaş', 'Marangoz'], ['Su', 'Bahçıvan'], ['Karamel', 'Pastacı'], ['Şekerli su', 'Limonatacı'],
    ['Paslı çivi', 'Sanatçı (eski görünüm)'], ['Su buharı', 'Ütücü'], ['Haşlanmış yumurta', 'Kahvaltıcı'], ['Kül', 'Bahçıvan (gübre)'],
  ];
  // son bölüm: tarayıcı bozulur, oyuncu ürünleri kendisi ayırır
  const SORT = ['Yanan mum', 'Erimiş mum', 'Buz', 'Kül ve duman', 'Demir parçaları', 'Kâğıt parçaları', 'Karamel', 'Şekerli su'];
  const BY = {};
  for (const k in RECIPES) BY[RECIPES[k].out] = RECIPES[k];

  const SLOT = (i) => [40 + (i % 4) * 96, 150 + Math.floor(i / 4) * 96];
  const MXY = (i) => [470 + (i % 3) * 156, 134 + Math.floor(i / 3) * 102];

  G.LEVELS.push({
    id: 'donusum',
    unit: 'madde',
    no: 2,
    title: 'Dönüşüm Atölyesi',
    topic: 'Fiziksel ve Kimyasal Değişim',
    emoji: '🔥',
    tile: 'planks',
    desc: 'Malzemeleri makinelere at, siparişleri üret. Moleküler mercek her şeyi görüyor!',
    card: {
      title: 'Fiziksel ve Kimyasal Değişim',
      text: '<b>Fiziksel değişim</b>: Maddenin <b>şekli, boyutu ya da hâli</b> değişir ama <b>kimliği (molekülleri) aynı</b> kalır. Örnek: kâğıdın yırtılması, odunun kesilmesi, buzun erimesi, suyun buharlaşması, şekerin suda çözünmesi.<br><b>Kimyasal değişim</b>: Maddenin <b>kimliği değişir, yeni maddeler oluşur</b>. Renk, koku, tat değişimi, gaz çıkışı, ısı/ışık açığa çıkması ipucudur. Örnek: yanma, paslanma, yumurtanın pişmesi, şekerin karamelleşmesi, sütün yoğurt olması, meyvenin çürümesi.<br>Hal değişimleri ve çözünme <b>fiziksel</b> değişimdir.',
    },
    create() {
      const s = { ord: 0, held: null, mx: 0, my: 0, lens: null, made: 0, wrong: 0, phase: 'make', sortI: 0, sortOK: 0, sortBad: 0, conv: null, t: 0, chest: { f: [], k: [] } };
      G.dbg = s; // test/hata ayıklama için
      const keys = Object.keys(ITEMS);
      const ui = G.ui;
      ui.clear();
      const gI = ui.group('🛠️ Atölye');
      ui.span(gI, 'Soldaki malzemeyi sürükle ve bir makinenin üstüne bırak. Ürünü molekül merceği inceler.', 'cnote');

      function refresh() {
        if (s.phase === 'make') G.hudInfo(`📦 Sipariş ${s.ord + 1}/${ORDERS.length}: <b>${ORDERS[s.ord][0]}</b> · 🛠️ Üretilen: ${s.made} · ⏱️ ${Math.floor(s.t)} sn`);
        else G.hudInfo(`🧺 Ayırma: ${s.sortI}/${SORT.length} · ✅ ${s.sortOK} · ❌ ${s.sortBad}`);
      }
      G.say(`Atölyeye hoş geldin! 🛠️ <b>${ORDERS[0][1]}</b> senden <b>${ORDERS[0][0]}</b> istiyor. Malzemeleri makinelere sürükle. Her ürünü <b>molekül merceği</b> 🔬 inceleyip doğru sandığa koyacak: <b>madde aynı mı kaldı, yeni madde mi oluştu?</b>`);
      refresh();

      function make(item, mi) {
        const m = MACH[mi];
        const r = RECIPES[`${item}|${m.id}`];
        const [x, y] = MXY(mi);
        if (!r) {
          G.sfx.fail();
          G.say(`${ITEMS[item].ic} ${ITEMS[item].n} + ${m.ic} ${m.n}: Bu makine bununla bir şey yapamadı. Başka bir makine dene!`);
          return;
        }
        G.sfx.pop();
        G.burst(x + 60, y + 40, 18, r.k ? ['#ff8a3d', '#555', '#ffd84a'] : ['#9fd8ef', '#fff'], { speed: 120 });
        s.made++;
        s.lens = { item, r, t: 0 };
        (r.k ? s.chest.k : s.chest.f).push(r.ic);
        const want = ORDERS[s.ord][0];
        const tag = r.k ? '<b style="color:#ff9a5a">KİMYASAL</b> değişim: yeni madde oluştu' : '<b style="color:#7fd3ff">FİZİKSEL</b> değişim: madde aynı';
        if (r.out === want) {
          G.sfx.ok();
          s.ord++;
          if (s.ord >= ORDERS.length) {
            s.phase = 'sortIntro';
            G.say(`${r.ic} <b>${r.out}</b>: ${tag}. ${r.why}<br>Bütün siparişler tamam! Ama... 💥 molekül merceği bozuldu! Son ürünleri <b>sen ayıracaksın</b>.`);
            G.later(startSort, 6500);
          } else G.say(`${r.ic} <b>${r.out}</b> teslim! ${tag}. ${r.why} Sıradaki: <b>${ORDERS[s.ord][1]}</b> → <b>${ORDERS[s.ord][0]}</b>`);
        } else {
          G.say(`${r.ic} <b>${r.out}</b> oldu (${tag}). ${r.why} Ama sipariş <b>${want}</b> idi.`);
        }
        refresh();
      }
      function startSort() {
        s.phase = 'sort';
        s.lens = null;
        ui.clear();
        const g = ui.group('🧺 Ayır (sandığa tıkla ya da tuşa bas)');
        ui.btn(g, '◀ Fiziksel<small>madde aynı (←)</small>', () => sortTo(false), 'big');
        ui.btn(g, 'Kimyasal ▶<small>yeni madde (→)</small>', () => sortTo(true), 'big');
        G.say('Bant çalışıyor! 🏭 Gelen her ürünü doğru sandığa koy: <b>Fiziksel</b> (madde aynı kaldı) ya da <b>Kimyasal</b> (yeni madde oluştu). Ürün bandın sonuna gelmeden karar ver!');
        nextConv();
        refresh();
      }
      function nextConv() {
        if (s.sortI >= SORT.length) {
          s.phase = 'done';
          s.conv = null;
          const sc = Math.max(150, Math.min(1000, 1000 - Math.max(0, s.t - 90) * 3 - s.wrong * 10 - s.sortBad * 90));
          G.say(`Ayırma bitti: <b>${s.sortOK}/${SORT.length}</b> doğru! 🎉 Unutma: Şekli, boyutu ya da hâli değişip <b>kimliği aynı</b> kalırsa <b>fiziksel</b>; <b>yeni madde</b> oluşursa <b>kimyasal</b> değişimdir. Yanma, paslanma, pişme, karamelleşme kimyasaldır; erime, donma, çözünme, kesilme fizikseldir.`);
          G.later(() => G.finish(sc), 7000);
          return;
        }
        const out = SORT[s.sortI];
        s.conv = { out, r: BY[out], x: -60 };
      }
      function sortTo(k) {
        if (s.phase !== 'sort' || !s.conv) return;
        const r = s.conv.r;
        const right = r.k === k;
        if (right) { s.sortOK++; G.sfx.coin(); } else { s.sortBad++; G.sfx.fail(); }
        G.burst(k ? 760 : 200, 420, 14, right ? ['#ffd84a', '#2ecc71'] : ['#e74c3c'], { speed: 110 });
        (r.k ? s.chest.k : s.chest.f).push(r.ic);
        G.say(`${r.ic} <b>${r.out}</b>: ${right ? 'Doğru sandık! ✅' : 'Yanlış sandık ❌'} ${r.k ? 'Kimyasal' : 'Fiziksel'} değişim. ${r.why}`);
        s.sortI++;
        nextConv();
        refresh();
      }

      const hitItem = (x, y) => keys.findIndex((k, i) => { const [sx, sy] = SLOT(i); return x >= sx && x < sx + 80 && y >= sy && y < sy + 80; });
      const hitMach = (x, y) => MACH.findIndex((m, i) => { const [mx, my] = MXY(i); return x >= mx && x < mx + 130 && y >= my && y < my + 92; });

      return {
        onPointer(x, y) {
          s.mx = x; s.my = y;
          if (s.phase === 'sort') {
            if (y > 360 && x < 400) sortTo(false);
            else if (y > 360 && x > 560) sortTo(true);
            return;
          }
          if (s.phase !== 'make') return;
          const i = hitItem(x, y);
          if (i >= 0) { s.held = keys[i]; G.sfx.click(); }
        },
        onPointerMove(x, y) { s.mx = x; s.my = y; },
        onPointerUp() {
          if (!s.held) return;
          const mi = hitMach(s.mx, s.my);
          if (mi >= 0) make(s.held, mi);
          s.held = null;
        },
        onKey(code) {
          if (code === 'ArrowLeft') sortTo(false);
          if (code === 'ArrowRight') sortTo(true);
        },
        update(dt) {
          if (s.phase !== 'done') s.t += dt;
          if (Math.floor(s.t) !== s.lt) { s.lt = Math.floor(s.t); refresh(); }
          if (s.lens) s.lens.t += dt;
          if (s.phase === 'sort' && s.conv) {
            s.conv.x += dt * (70 + s.sortI * 8);
            if (s.conv.x > 560) {
              s.sortBad++;
              G.sfx.fail();
              const r = s.conv.r;
              G.say(`${r.ic} <b>${r.out}</b> bandın sonuna düştü ⏱️ Bu bir <b>${r.k ? 'kimyasal' : 'fiziksel'}</b> değişimdi. ${r.why}`);
              s.sortI++;
              nextConv();
              refresh();
            }
          }
        },
        draw(c) {
          for (let x = 0; x < G.W; x += 48) for (let y = 0; y < G.H; y += 48) G.tile(c, 'planks', x, y, 48);
          c.fillStyle = 'rgba(0,0,0,0.35)';
          c.fillRect(0, 0, G.W, G.H);
          if (s.phase === 'sort' || s.phase === 'done') return drawSort(c);
          // malzeme rafı
          G.panel(c, 24, 100, 400, 230, 0.8);
          G.text(c, '📦 Malzemeler (sürükle)', 40, 128, { size: 15, color: '#ffd84a' });
          keys.forEach((k, i) => {
            const [x, y] = SLOT(i);
            G.tile(c, 'crate', x, y, 80);
            c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x, y + 56, 80, 24);
            G.text(c, ITEMS[k].ic, x + 40, y + 46, { size: 32, align: 'center', shadow: false });
            G.text(c, ITEMS[k].n, x + 40, y + 74, { size: 12, align: 'center' });
          });
          // makineler
          MACH.forEach((m, i) => {
            const [x, y] = MXY(i);
            const hot = s.held && x <= s.mx && s.mx < x + 130 && y <= s.my && s.my < y + 92;
            G.tile(c, 'bricks', x, y, 130, 92);
            c.fillStyle = hot ? 'rgba(255,216,74,0.35)' : 'rgba(0,0,0,0.35)';
            c.fillRect(x, y, 130, 92);
            c.fillStyle = '#222'; c.fillRect(x + 25, y + 10, 80, 48);
            c.fillStyle = m.id === 'isit' || m.id === 'yak' ? `rgba(255,${120 + Math.sin(G.time * 9 + i) * 40},40,0.8)` : m.id === 'dondur' ? 'rgba(160,220,255,0.7)' : m.id === 'nem' ? 'rgba(90,150,220,0.6)' : 'rgba(200,200,200,0.4)';
            c.fillRect(x + 29, y + 14, 72, 40);
            G.text(c, m.ic, x + 65, y + 45, { size: 28, align: 'center', shadow: false });
            G.text(c, m.n, x + 65, y + 80, { size: 14, align: 'center' });
            c.strokeStyle = hot ? '#ffd84a' : 'rgba(0,0,0,0.6)'; c.lineWidth = 3; c.strokeRect(x, y, 130, 92);
          });
          // sipariş
          G.panel(c, 24, 14, 400, 74, 0.85);
          const O = ORDERS[Math.min(s.ord, ORDERS.length - 1)];
          G.text(c, `📜 ${O[1]} istiyor:`, 40, 42, { size: 15, color: '#ffd84a' });
          G.text(c, `${BY[O[0]].ic} ${O[0]}`, 40, 74, { size: 22 });
          // sandıklar
          drawChests(c, 470, 14);
          // molekül merceği
          drawLens(c);
          // tutulan malzeme
          if (s.held) G.text(c, ITEMS[s.held].ic, s.mx, s.my + 12, { size: 40, align: 'center' });
        },
      };

      function drawChests(c, x, y) {
        G.panel(c, x, y, 468, 108, 0.85);
        G.text(c, '🔵 Fiziksel: madde aynı', x + 14, y + 26, { size: 14, color: '#7fd3ff' });
        G.text(c, '🟠 Kimyasal: yeni madde', x + 248, y + 26, { size: 14, color: '#ff9a5a' });
        s.chest.f.slice(-8).forEach((ic, i) => G.text(c, ic, x + 24 + (i % 4) * 46, y + 60 + Math.floor(i / 4) * 34, { size: 24, shadow: false }));
        s.chest.k.slice(-8).forEach((ic, i) => G.text(c, ic, x + 258 + (i % 4) * 46, y + 60 + Math.floor(i / 4) * 34, { size: 24, shadow: false }));
        c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x + 234, y + 10, 2, 92);
      }

      // Parçacık çizimi: tür → şekil
      function particle(c, kind, x, y, k) {
        const R = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x + dx * k, y + dy * k, w * k, h * k); };
        if (kind === 'h2o') { R(-3, -3, 6, 6, '#e74c3c'); R(-7, -6, 4, 4, '#fff'); R(3, -6, 4, 4, '#fff'); }
        else if (kind === 'sug') { R(-6, -3, 12, 6, '#fff'); R(-2, -6, 4, 12, '#f4d06f'); }
        else if (kind === 'fe') R(-4, -4, 8, 8, '#b8c2cc');
        else if (kind === 'rust') { R(-4, -4, 8, 8, '#a0522d'); R(3, -7, 4, 4, '#e74c3c'); }
        else if (kind === 'co2') { R(-3, -3, 6, 6, '#333'); R(-8, -2, 5, 5, '#e74c3c'); R(3, -2, 5, 5, '#e74c3c'); }
        else if (kind === 'ash') R(-3, -3, 6, 6, '#555');
        else if (kind === 'pro') { R(-7, -2, 14, 4, '#f7c46c'); R(-3, -6, 4, 12, '#f7c46c'); }
        else if (kind === 'pro2') { R(-6, -6, 5, 5, '#e3a13a'); R(1, -1, 5, 5, '#e3a13a'); R(-3, 2, 4, 4, '#e3a13a'); }
        else if (kind === 'car') { R(-5, -5, 10, 10, '#8a4b14'); }
        else if (kind === 'wax') { R(-7, -2, 14, 4, '#f6d6a8'); }
        else R(-5, -5, 10, 10, '#c49a6c');
      }
      function after(item, r) {
        if (!r.k) return null;
        return { odun: ['co2', 'ash', 'h2o'], kagit: ['co2', 'ash'], seker: ['car', 'h2o'], civi: ['rust'], yumurta: ['pro2'], mum: ['co2', 'h2o'] }[item];
      }
      function drawLens(c) {
        const L = s.lens;
        const x = 24, y = 340, w = 912, h = 190;
        G.panel(c, x, y, w, h, 0.88);
        G.text(c, '🔬 Molekül merceği', x + 14, y + 24, { size: 15, color: '#ffd84a' });
        if (!L) { G.text(c, 'Bir ürün yaptığında, öncesini ve sonrasını tanecik düzeyinde burada göreceksin.', x + w / 2, y + 110, { size: 15, align: 'center', color: '#ddd' }); return; }
        const kind = ITEMS[L.item].p[1];
        const aft = after(L.item, L.r);
        const box = (bx, title, draw) => {
          c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(bx, y + 36, 300, 140);
          c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; c.strokeRect(bx, y + 36, 300, 140);
          G.text(c, title, bx + 150, y + 54, { size: 13, align: 'center' });
          draw(bx);
        };
        box(x + 20, `Önce: ${ITEMS[L.item].ic} ${ITEMS[L.item].n}`, (bx) => {
          for (let i = 0; i < 12; i++) particle(c, kind, bx + 40 + (i % 6) * 44, y + 92 + Math.floor(i / 6) * 50, 2.2);
        });
        G.text(c, '➜', x + 352, y + 116, { size: 34, align: 'center' });
        box(x + 384, `Sonra: ${L.r.ic} ${L.r.out}`, (bx) => {
          const out = L.r.out;
          for (let i = 0; i < 12; i++) {
            let px = bx + 40 + (i % 6) * 44, py = y + 92 + Math.floor(i / 6) * 50;
            let kk = aft ? aft[i % aft.length] : kind;
            if (!aft) {
              const jig = out.includes('buhar') ? 14 : out === 'Su' || out.includes('Erimiş') || out.includes('Şekerli') ? 6 : 1;
              px += Math.sin(G.time * 5 + i * 1.7) * jig; py += Math.cos(G.time * 4 + i) * jig;
              if (out === 'Şekerli su' && i % 2) kk = 'h2o';
              if (out.includes('parça') || out === 'Talaş') px += (i % 2) * 8;
            }
            particle(c, kk, px, py, 2.2);
          }
        });
        G.text(c, L.r.k ? 'YENİ MADDE' : 'MADDE AYNI', x + 806, y + 92, { size: 20, align: 'center', color: L.r.k ? '#ff9a5a' : '#7fd3ff' });
        G.text(c, L.r.k ? 'Kimyasal değişim' : 'Fiziksel değişim', x + 806, y + 120, { size: 16, align: 'center' });
        G.text(c, L.r.k ? 'Tanecikler değişti' : 'Tanecikler aynı,', x + 806, y + 146, { size: 13, align: 'center', bold: false });
        G.text(c, L.r.k ? 'yeni tanecikler oluştu' : 'düzeni / yeri değişti', x + 806, y + 164, { size: 13, align: 'center', bold: false });
      }
      function drawSort(c) {
        drawChests(c, 246, 14);
        // bant
        const by = 250;
        c.fillStyle = '#333'; c.fillRect(0, by, 620, 40);
        for (let x = (G.time * 80) % 40 - 40; x < 620; x += 40) { c.fillStyle = '#555'; c.fillRect(x, by + 4, 20, 32); }
        c.fillStyle = '#222'; c.fillRect(600, by - 10, 30, 60);
        G.text(c, '⚠️', 615, by - 16, { size: 20, align: 'center', shadow: false });
        // bozuk mercek
        G.panel(c, 650, 150, 290, 150, 0.85);
        G.text(c, '🔬 Mercek', 795, 180, { size: 16, align: 'center', color: '#ffd84a' });
        G.text(c, '💥 BOZUK', 795, 232, { size: 30, align: 'center', color: Math.sin(G.time * 6) > 0 ? '#e74c3c' : '#ff9a5a' });
        G.text(c, 'Kararı sen ver!', 795, 270, { size: 14, align: 'center' });
        if (s.conv) {
          G.text(c, s.conv.r.ic, s.conv.x, by - 6, { size: 44, align: 'center' });
          G.text(c, s.conv.out, s.conv.x, by + 70, { size: 16, align: 'center', color: '#ffd84a' });
        }
        // sandıklar (tıklanabilir)
        const chest = (x, label, col, key) => {
          G.tile(c, 'chest', x, 380, 150, 120);
          c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(x - 20, 500, 190, 34);
          G.text(c, label, x + 75, 523, { size: 16, align: 'center', color: col });
          G.text(c, key, x + 75, 372, { size: 22, align: 'center' });
        };
        chest(120, 'Fiziksel (madde aynı)', '#7fd3ff', '◀');
        chest(700, 'Kimyasal (yeni madde)', '#ff9a5a', '▶');
        if (s.phase === 'done') G.text(c, `✅ ${s.sortOK}/${SORT.length}`, 480, 450, { size: 40, align: 'center', color: '#ffd84a' });
      }
    },
  });
})();

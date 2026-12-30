/* DNA 2 – Kalıtım Çiftliği: Baskın/çekinik gen, genotip/fenotip, çaprazlama ve olasılık */
(function () {
  'use strict';
  const SLOTS = [];
  for (let i = 0; i < 8; i++) SLOTS.push({ x: 90 + (i % 4) * 140, y: i < 4 ? 270 : 455 });
  const black = (g) => g.includes('B');
  const norm = (a, b) => (a === 'B' || b !== 'B' ? a + b : b + a);

  function drawRabbit(c, x, y, g, o = {}) {
    const k = o.k || 1;
    const fur = black(g) ? '#2e2a2a' : '#f4f1ea';
    const shade = black(g) ? '#1b1818' : '#d8d2c4';
    const R = (px, py, w, h, col) => { c.fillStyle = col; c.fillRect(x + px * k, y + py * k, w * k, h * k); };
    const hop = o.hop ? -Math.abs(Math.sin(o.hop)) * 8 : 0;
    y += hop * k;
    R(-26, -30, 46, 28, fur); // gövde
    R(-26, -8, 46, 6, shade);
    R(-22, -4, 10, 4, shade); R(8, -4, 10, 4, shade); // ayaklar
    R(14, -46, 24, 22, fur); // kafa
    R(16, -70, 7, 26, fur); R(27, -70, 7, 26, fur); // kulaklar
    R(18, -66, 3, 18, '#f3a6b8'); R(29, -66, 3, 18, '#f3a6b8');
    R(30, -40, 4, 4, black(g) ? '#ffffff' : '#d6336c'); // göz
    R(36, -32, 3, 3, '#f3a6b8'); // burun
    R(-32, -26, 8, 8, black(g) ? '#4a4444' : '#ffffff'); // kuyruk
  }
  function drawAlleles(c, x, y, g) {
    [...g].forEach((a, i) => {
      const big = a === 'B';
      c.fillStyle = big ? '#3a3333' : '#f4f1ea';
      c.fillRect(x - 24 + i * 26, y, 22, 22);
      c.strokeStyle = big ? '#ffd84a' : '#888';
      c.lineWidth = 2;
      c.strokeRect(x - 24 + i * 26, y, 22, 22);
      G.text(c, a, x - 13 + i * 26, y + 17, { size: 15, align: 'center', color: big ? '#ffd84a' : '#333', shadow: false });
    });
  }

  G.LEVELS.push({
    id: 'kalitim',
    unit: 'dna',
    no: 2,
    title: 'Kalıtım Çiftliği',
    topic: 'Kalıtım ve Çaprazlama',
    emoji: '🐰',
    tile: 'grass',
    desc: 'Tavşanları eşleştir, yavruların rengini genlerle yönet.',
    card: {
      title: 'Kalıtım',
      text: '<b>Kalıtım</b>: Özelliklerin anne ve babadan yavrulara <b>genlerle</b> aktarılmasıdır. Kalıtımı ilk inceleyen bilim insanı <b>Mendel</b>\'dir (bezelyelerle).<br>Her özellik için yavruda <b>iki gen</b> bulunur: biri anneden, biri babadan gelir.<br><b>Baskın</b> gen (B) varsa özellik görünür. <b>Çekinik</b> gen (b) ancak iki tane olunca (bb) görünür.<br><b>Genotip</b>: genlerin yazılışı (BB, Bb, bb). <b>Fenotip</b>: dışarıdan görünen özellik (siyah, beyaz). BB ve bb <b>saf döl</b>, Bb <b>melez</b>dir.<br><b>Çaprazlama tablosu</b> sonuçların <b>olasılığını</b> gösterir, kesin sonucu değil. Akraba evliliği çekinik hastalıkların görülme olasılığını artırır.',
    },
    create() {
      const s = {
        pen: [{ g: 'BB' }, { g: 'Bb' }, { g: 'BB' }, { g: 'Bb' }, null, null, null, null],
        sel: [], task: 0, breeds: 0, tBreeds: 0, score: 0, kids: null, kidT: 0, busy: false, lucky: false,
      };
      G.dbg = s; // test/hata ayıklama için
      s.pen.forEach((r, i) => r && (r.born = i));
      let bornN = 10;
      const TASKS = [
        { goal: 'Siyah anne-babadan BEYAZ yavru elde et', say: 'Çiftliğe hoş geldin! 🐰 Ağıldaki tavşanların hepsi <b>siyah</b>. Müşteri <b>beyaz</b> bir tavşan istiyor! İki tavşana tıkla, eşleştir ve yavrularına bak. Tavşanların altındaki <b>gen bloklarına</b> dikkat et.' },
        { goal: 'Yavruları KESİNLİKLE hepsi siyah olacak bir çift eşleştir', say: 'Yeni sipariş: Bir çiftçi, yavrularının <b>kesinlikle siyah</b> olmasını istiyor. Sağdaki <b>çaprazlama tablosu</b> sana olasılıkları gösterir. Beyaz yavru olasılığı <b>%0</b> olan bir çift seç!' },
        { goal: 'Yavrularının YARISI beyaz olabilecek bir çift eşleştir', say: 'Şimdi bir araştırmacı, yavrularının <b>%50</b>\'sinin beyaz olabileceği bir çift istiyor. Tabloda %50 beyaz çıkan çifti bul ve eşleştir.' },
        { goal: 'Ağılda en az 6 BEYAZ tavşan olsun', say: 'Büyük sipariş: Pazara <b>6 beyaz tavşan</b> lazım! En az eşleştirmeyle başarabilir misin? Hangi çift <b>hep</b> beyaz yavru verir?' },
      ];
      const ui = G.ui;
      ui.clear();
      const gA = ui.group('💞 Seçili iki tavşanı');
      const breedBtn = ui.btn(gA, '💞 Eşleştir', breed, 'go big');
      ui.btn(gA, '✖ Seçimi temizle', () => { s.sel = []; paint(); }, 'small');
      function paint() { breedBtn.disabled = s.sel.length !== 2 || s.busy; }
      function refresh() {
        G.hudInfo(`🎯 Görev ${s.task + 1}/4 · 💞 Eşleştirme: ${s.breeds} · 🐇 Beyaz: ${s.pen.filter((r) => r && !black(r.g)).length}`);
      }
      function punnett() {
        if (s.sel.length !== 2) return null;
        const a = s.pen[s.sel[0]].g, b = s.pen[s.sel[1]].g;
        const cells = [];
        for (const x of a) for (const y of b) cells.push(norm(x, y));
        const white = cells.filter((g) => !black(g)).length / 4;
        return { a, b, cells, white };
      }
      function ensure(g, n = 1) {
        // gereken tavşan ağılda yoksa komşu çiftlikten gelir
        let added = false;
        while (s.pen.filter((r) => r && r.g === g).length < n) {
          let k = s.pen.indexOf(null);
          if (k < 0) {
            let old = 1e9;
            s.pen.forEach((r, q) => { if (r.born < old && s.pen.filter((z) => z && z.g === r.g).length > 1) { old = r.born; k = q; } });
            if (k < 0) k = 0;
          }
          s.pen[k] = { g, born: bornN++, newT: 1.5 };
          added = true;
        }
        return added;
      }
      function startTask() {
        s.tBreeds = 0;
        s.sel = [];
        const need = [[], [['BB']], [['Bb'], ['bb']], [['bb', 2]]][s.task];
        let added = false;
        for (const [g, n] of need) added = ensure(g, n) || added;
        G.say(TASKS[s.task].say + (added ? ' <i>(Komşu çiftlikten yeni tavşan geldi 🚚)</i>' : ''));
        refresh();
      }
      function taskDone(msg) {
        const sc = Math.max(100, 250 - 30 * Math.max(0, s.tBreeds - 1));
        s.score += sc;
        G.sfx.ok();
        G.say(msg);
        s.busy = true;
        paint();
        G.later(() => {
          s.busy = false;
          s.task++;
          if (s.task >= TASKS.length) G.finish(s.score);
          else { startTask(); paint(); }
        }, 5200);
      }
      function breed() {
        if (s.sel.length !== 2 || s.busy) return;
        const P = punnett();
        const [i, j] = s.sel;
        const pa = s.pen[i].g, pb = s.pen[j].g;
        const kids = [];
        for (let n = 0; n < 4; n++) kids.push(norm(pa[Math.floor(Math.random() * 2)], pb[Math.floor(Math.random() * 2)]));
        s.breeds++;
        s.tBreeds++;
        s.kids = kids;
        s.kidT = 0;
        s.busy = true;
        paint();
        G.sfx.pop();
        G.burst(SLOTS[i].x, SLOTS[i].y - 50, 10, ['#ff6fb5', '#ff9ccf'], { speed: 80, g: -40 });
        G.burst(SLOTS[j].x, SLOTS[j].y - 50, 10, ['#ff6fb5', '#ff9ccf'], { speed: 80, g: -40 });
        G.later(() => {
          // yavruları ağıla yerleştir (boş yer yoksa seçili olmayan en yaşlıların yerine)
          for (const g of kids) {
            let k = s.pen.indexOf(null);
            if (k < 0) {
              let old = 1e9;
              s.pen.forEach((r, q) => { if (!s.sel.includes(q) && r.born < old) { old = r.born; k = q; } });
            }
            s.pen[k] = { g, born: bornN++, newT: 1.2 };
          }
          s.kids = null;
          s.busy = false;
          check(P, kids);
          paint();
          refresh();
        }, 2600);
        refresh();
      }
      function check(P, kids) {
        const whites = kids.filter((g) => !black(g)).length;
        const t = s.task;
        if (t === 0) {
          if (whites > 0) taskDone(`Beyaz yavru doğdu! 🎉 İki <b>Bb</b> siyah tavşanda beyaz gen (b) <b>gizliydi</b>. Baskın B, çekinik b'yi bastırır. Yavru iki b alınca (<b>bb</b>) beyaz oldu.`);
          else if (P.white === 0) G.say('Bu çiftin yavrularında hiç <b>b b</b> birleşimi oluşamıyor. Çaprazlama tablosuna bak: beyaz olasılığı %0. Başka bir çift dene!');
          else G.say(`Bu sefer beyaz çıkmadı, ama tabloya göre her yavrunun beyaz olma olasılığı <b>%${P.white * 100}</b>. Olasılık kesinlik değildir. Tekrar dene!`);
        } else if (t === 1) {
          if (P.white === 0) taskDone('Mükemmel! ✅ Anne ya da babadan biri <b>BB</b> (saf siyah) olunca her yavru en az bir <b>B</b> alır, yani hepsi siyah olur.');
          else if (whites === 0) G.say(`Yavruların hepsi siyah çıktı ama bu <b>şans</b>! Tabloya bak: her yavrunun beyaz olma olasılığı <b>%${P.white * 100}</b>. Çiftçi garanti istiyor.`);
          else G.say(`Beyaz yavru çıktı 😅 Tabloda beyaz olasılığı %${P.white * 100}. Beyaz olasılığı <b>%0</b> olan çifti ara.`);
        } else if (t === 2) {
          if (P.white === 0.5) taskDone('Tam isabet! ✅ <b>Bb × bb</b> çiftinde yavruların yarısı Bb (siyah), yarısı bb (beyaz) olabilir: olasılık <b>%50</b>.');
          else G.say(`Bu çiftte beyaz olasılığı <b>%${P.white * 100}</b>. %50 olanı bul: bir melez siyah (Bb) ile bir beyaz (bb)?`);
        } else if (t === 3) {
          const w = s.pen.filter((r) => r && !black(r.g)).length;
          if (w >= 6) taskDone(`Sipariş hazır! 🐇 İki <b>bb</b> beyaz tavşan sadece b geni verebilir; yavruları <b>her zaman</b> beyaz olur. Çekinik özellik saf döldür.`);
          else if (P.white === 1) G.say(`Doğru yoldasın, ${w} beyaz tavşan var. Devam!`);
          else G.say(`Ağılda ${w} beyaz tavşan var. Hangi çiftin yavruları <b>%100</b> beyaz olur?`);
        }
      }
      startTask();
      paint();

      return {
        onPointer(x, y) {
          if (s.busy) return;
          for (let i = 0; i < 8; i++) {
            const r = s.pen[i];
            if (!r) continue;
            const S = SLOTS[i];
            if (x > S.x - 45 && x < S.x + 50 && y > S.y - 80 && y < S.y + 32) {
              const q = s.sel.indexOf(i);
              if (q >= 0) s.sel.splice(q, 1);
              else { s.sel.push(i); if (s.sel.length > 2) s.sel.shift(); }
              G.sfx.click();
              paint();
              return;
            }
          }
        },
        update(dt) {
          s.kidT += dt;
          s.pen.forEach((r) => r && r.newT && (r.newT = Math.max(0, r.newT - dt)));
        },
        draw(c) {
          G.sky(c, '#8fd3ff', '#dff3ff');
          G.clouds(c, 30, 3, 6);
          for (let x = 0; x < G.W; x += 30) G.tile(c, 'grass', x, 150, 30);
          c.fillStyle = '#5da83c';
          c.fillRect(0, 180, G.W, G.H);
          const rr = G.rng(21);
          for (let i = 0; i < 160; i++) { c.fillStyle = rr() < 0.5 ? '#6fbf4a' : '#4e9631'; c.fillRect(rr() * G.W, 180 + rr() * 360, 6, 4); }
          // çit
          for (let x = 20; x < 600; x += 40) G.tile(c, 'planks', x, 150, 10, 40);
          G.tile(c, 'planks', 20, 160, 580, 8);
          // görev paneli
          G.panel(c, 12, 12, 600, 50);
          G.text(c, `🎯 ${TASKS[Math.min(s.task, 3)].goal}`, 26, 44, { size: 16, color: '#ffd84a' });
          // tavşanlar
          s.pen.forEach((r, i) => {
            const S = SLOTS[i];
            c.fillStyle = 'rgba(0,0,0,0.18)';
            c.fillRect(S.x - 50, S.y - 4, 100, 8);
            if (!r) return;
            const sel = s.sel.includes(i);
            if (sel) {
              c.strokeStyle = '#ffd84a';
              c.lineWidth = 4;
              c.strokeRect(S.x - 48, S.y - 82, 98, 116);
            }
            drawRabbit(c, S.x, S.y, r.g, { hop: sel || r.newT ? G.time * 6 + i : 0 });
            drawAlleles(c, S.x + 4, S.y + 6, r.g);
            if (r.newT) G.text(c, 'YENİ', S.x, S.y - 86, { size: 13, align: 'center', color: '#8dff9a' });
          });
          // çaprazlama tablosu
          const P = punnett();
          const px = 640, py = 76;
          G.panel(c, px, py, 306, 330);
          G.text(c, 'ÇAPRAZLAMA TABLOSU', px + 153, py + 24, { size: 14, align: 'center', color: '#ffd84a' });
          if (!P) {
            G.text(c, 'İki tavşan seç 👆', px + 153, py + 150, { size: 16, align: 'center' });
            G.text(c, 'Her yavru, anneden 1 ve', px + 153, py + 190, { size: 13, align: 'center', bold: false });
            G.text(c, 'babadan 1 gen alır.', px + 153, py + 208, { size: 13, align: 'center', bold: false });
          } else {
            const cx = px + 90, cy = py + 80, cs = 90;
            [...P.a].forEach((a, i) => G.text(c, a, cx + i * cs + cs / 2, cy - 12, { size: 22, align: 'center', color: a === 'B' ? '#ffd84a' : '#ddd' }));
            [...P.b].forEach((a, i) => G.text(c, a, cx - 24, cy + i * cs + cs / 2 + 8, { size: 22, align: 'center', color: a === 'B' ? '#ffd84a' : '#ddd' }));
            G.text(c, '1. ebeveyn →', cx, cy - 36, { size: 11, bold: false, color: '#ccc' });
            G.text(c, '2. ebeveyn ↓', px + 10, cy - 12, { size: 11, bold: false, color: '#ccc' });
            P.cells.forEach((g, n) => {
              const i = Math.floor(n / 2), j = n % 2; // i: 1. ebeveyn, j: 2. ebeveyn
              const x = cx + i * cs, y = cy + j * cs;
              c.fillStyle = black(g) ? 'rgba(60,50,50,0.9)' : 'rgba(240,236,226,0.9)';
              c.fillRect(x + 2, y + 2, cs - 4, cs - 4);
              drawRabbit(c, x + cs / 2 - 4, y + cs - 26, g, { k: 0.75 });
              G.text(c, g, x + cs / 2, y + cs - 6, { size: 14, align: 'center', color: black(g) ? '#ffd84a' : '#333', shadow: false });
            });
            G.text(c, `Siyah: %${(1 - P.white) * 100}   Beyaz: %${P.white * 100}`, px + 153, py + 300, { size: 16, align: 'center', color: '#fff' });
            G.text(c, '(her yavru için olasılık)', px + 153, py + 320, { size: 11, align: 'center', bold: false, color: '#ccc' });
          }
          // yavru gösterimi
          if (s.kids) {
            G.panel(c, 160, 190, 620, 220, 0.85);
            G.text(c, '🍼 Yavrular doğuyor!', 470, 225, { size: 20, align: 'center', color: '#ffd84a' });
            s.kids.forEach((g, n) => {
              if (s.kidT < 0.4 + n * 0.45) return;
              const x = 250 + n * 145;
              drawRabbit(c, x, 360, g, { hop: G.time * 5 + n });
              drawAlleles(c, x + 4, 366, g);
            });
          }
        },
      };
    },
  });
})();

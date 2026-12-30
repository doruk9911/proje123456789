/* DNA 5 – Gen Makası: Biyoteknoloji ve genetik mühendisliği (insülin geninin bakteriye aktarılması) */
(function () {
  'use strict';
  const SITE = 'GAATTC';
  const N = 44, W = 19, X0 = 62, SY = 200; // insan DNA'sı şeridi
  const GENE = [10, 29], OUT = [4, 30], INNER = 16;
  const RC = { x: 690, y: 330 }, RR = 88, RN = 24, RSITE = 9; // plazmid halkası
  const COL = () => G.DNA.COL;

  function makeStrand() {
    for (;;) {
      const a = Array.from({ length: N }, () => 'ATGC'[Math.floor(Math.random() * 4)]);
      const put = (i, w) => [...w].forEach((b, k) => (a[i + k] = b));
      put(OUT[0], SITE); put(OUT[1], SITE); put(INNER, SITE); put(38, 'GAATTA'); put(0, 'GATT');
      const str = a.join('');
      const hits = [];
      for (let i = 0; i <= N - 6; i++) if (str.slice(i, i + 6) === SITE) hits.push(i);
      if (hits.join() === [OUT[0], INNER, OUT[1]].join()) return a;
    }
  }
  function makeRing() {
    for (;;) {
      const a = Array.from({ length: RN }, () => 'ATGC'[Math.floor(Math.random() * 4)]);
      [...SITE].forEach((b, k) => (a[RSITE + k] = b));
      const str = a.join('') + a.slice(0, 5).join('');
      let n = 0;
      for (let i = 0; i < RN; i++) if (str.slice(i, i + 6) === SITE) n++;
      if (n === 1) return a;
    }
  }
  const ang = (i) => -Math.PI / 2 + (i / RN) * Math.PI * 2;

  G.LEVELS.push({
    id: 'biyotek',
    unit: 'dna',
    no: 5,
    title: 'Gen Makası',
    topic: 'Biyoteknoloji',
    emoji: '✂️',
    tile: 'chest',
    desc: 'İnsülin genini kes, bakteriye yerleştir ve ilaç üret.',
    card: {
      title: 'Biyoteknoloji',
      text: '<b>Biyoteknoloji</b>: Canlıları ve onların parçalarını kullanarak insanlara yararlı ürünler elde etme teknolojisidir. <b>Genetik mühendisliği</b> ise genlerin yerini değiştirme, gen aktarma çalışmalarıdır.<br>Özel <b>kesici enzimler</b> DNA\'yı belirli dizilerden keser. İnsülin geni bakterinin <b>plazmidine</b> eklenir, bakteri çoğalırken <b>insülin</b> üretir (şeker hastalığı tedavisi).<br>Diğer uygulamalar: <b>gen aktarımı yapılmış (GDO\'lu)</b> bitkiler, <b>klonlama</b> (Dolly koyunu), <b>gen tedavisi</b>, suçlu ve kimlik tespitinde <b>DNA parmak izi</b>.<br>Biyoteknolojinin yararları yanında <b>etik</b> ve <b>biyogüvenlik</b> kaygıları da vardır; bilim insanları ve toplum bunları birlikte tartışmalıdır.',
    },
    create() {
      const s = {
        phase: 'cut', t: 0, strand: makeStrand(), cuts: [], hover: -1, wrong: 0, broken: 0, brokenT: 0,
        ring: makeRing(), ringOpen: false, rhover: -1, frag: { x: 120, y: 110, drag: false, ox: 0, oy: 0 },
        n: 1, acc: 0, done: false, lift: 0,
      };
      G.dbg = s; // test/hata ayıklama için
      const ui = G.ui;
      function controls() {
        ui.clear();
        if (s.phase === 'grow') {
          const g = ui.group('🦠 Bakteriler');
          ui.hold(g, '⏩ Çoğalt (basılı tut)', 'KeyF', 'go big');
        } else {
          const g = ui.group('✂️ Kesici enzim');
          ui.span(g, s.phase === 'paste' ? 'İnsülin genini sürükle, plazmidin açık yerine bırak.' : 'Enzimi DNA üzerinde gezdir, kesmek için tıkla. Sadece GAATTC dizisini keser.', 'cnote');
        }
      }
      function refresh() {
        const ph = { cut: '1. İnsan DNA\'sını kes', plasmid: '2. Plazmidi aç', paste: '3. Geni yerleştir', grow: '4. Bakterileri çoğalt' }[s.phase];
        G.hudInfo(`🎯 ${ph} · ⏱️ ${Math.floor(s.t)} sn · ❌ ${s.wrong}`);
      }
      controls();
      G.say('Şeker hastası çocuklar için <b>insülin</b> lazım! 💉 İnsan DNA\'sındaki <b>insülin genini</b> bir bakteriye aktaracağız. Elindeki <b>kesici enzim</b> ✂️ DNA\'yı yalnızca <b>G A A T T C</b> dizisini bulduğu yerden keser. Geni <b>iki yanından</b> kes!');
      refresh();

      function tryCut(i) {
        const w = s.strand.slice(i, i + 6).join('');
        if (w !== SITE) {
          s.wrong++;
          G.sfx.fail();
          G.say(`Enzim <b>${w}</b> dizisini tanımadı ✋ Sadece <b>GAATTC</b> gördüğü yerden keser. Şeridi dikkatle tara!`);
          refresh();
          return;
        }
        if (s.cuts.includes(i)) return;
        G.sfx.crack();
        if (i === INNER) {
          s.broken++;
          s.brokenT = 2.2;
          s.cuts.push(i);
          G.sfx.fail();
          G.say('Eyvah! İnsülin geninin <b>ortasından</b> kestin, gen ikiye bölündü 💔 Doğru yer burası değildi. Yeni bir DNA örneği getiriliyor...');
          return;
        }
        s.cuts.push(i);
        G.burst(X0 + (i + 1) * W, SY + 10, 14, ['#ffd84a', '#fff'], { speed: 120, g: 0 });
        if (OUT.every((o) => s.cuts.includes(o))) {
          G.sfx.ok();
          s.phase = 'lift';
          G.say('İnsülin geni serbest! 🧬 Şimdi bakterinin halka şeklindeki küçük DNA\'sını, yani <b>plazmidi</b> aynı enzimle aç. Halkada da GAATTC\'yi bul!');
          G.later(() => { s.phase = 'plasmid'; controls(); refresh(); }, 1600);
        } else G.say('Bir kesim tamam! ✂️ Genin <b>öbür yanında</b> da GAATTC var mı?');
        refresh();
      }

      return {
        onPointerMove(x, y) {
          if (s.phase === 'cut') {
            s.hover = y > SY - 70 && y < SY + 90 ? Math.max(0, Math.min(N - 6, Math.round((x - X0) / W - 3))) : -1;
          } else if (s.phase === 'plasmid') {
            const d = Math.hypot(x - RC.x, y - RC.y);
            if (d > RR - 40 && d < RR + 40) {
              let a = Math.atan2(y - RC.y, x - RC.x) + Math.PI / 2;
              if (a < 0) a += Math.PI * 2;
              s.rhover = (Math.round((a / (Math.PI * 2)) * RN - 2.5) + RN) % RN;
            } else s.rhover = -1;
          } else if (s.phase === 'paste' && s.frag.drag) {
            s.frag.x = x - s.frag.ox;
            s.frag.y = y - s.frag.oy;
          }
        },
        onPointer(x, y) {
          this.onPointerMove(x, y);
          if (s.phase === 'cut' && s.hover >= 0 && !s.brokenT) tryCut(s.hover);
          else if (s.phase === 'plasmid' && s.rhover >= 0) {
            const w = Array.from({ length: 6 }, (_, k) => s.ring[(s.rhover + k) % RN]).join('');
            if (w === SITE) {
              s.ringOpen = true;
              s.phase = 'paste';
              G.sfx.crack();
              G.burst(RC.x + Math.cos(ang(RSITE + 0.5)) * RR, RC.y + Math.sin(ang(RSITE + 0.5)) * RR, 14, ['#ffd84a', '#fff'], { speed: 110, g: 0 });
              G.say('Plazmid açıldı! 🔓 Kesilen uçlar <b>yapışkan</b>: aynı enzimle kesilen gen buraya tam oturur. İnsülin genini <b>sürükleyip</b> açılan yere bırak.');
              controls();
              refresh();
            } else {
              s.wrong++;
              G.sfx.fail();
              G.say(`Enzim <b>${w}</b> dizisini kesmez ✋ Halkada GAATTC'yi ara (saat yönünde oku).`);
              refresh();
            }
          } else if (s.phase === 'paste') {
            const F = s.frag, len = (OUT[1] - OUT[0]) * 12;
            if (x > F.x - 10 && x < F.x + len + 10 && y > F.y - 20 && y < F.y + 30) { F.drag = true; F.ox = x - F.x; F.oy = y - F.y; }
          }
        },
        onPointerUp() {
          const F = s.frag;
          if (s.phase !== 'paste' || !F.drag) return;
          F.drag = false;
          const gx = RC.x + Math.cos(ang(RSITE + 0.5)) * RR, gy = RC.y + Math.sin(ang(RSITE + 0.5)) * RR;
          const len = (OUT[1] - OUT[0]) * 12;
          if (Math.hypot(F.x + len / 2 - gx, F.y - gy) < 110) {
            s.phase = 'grow';
            G.sfx.ok();
            G.say('Gen yerleşti! 🧬 Bu yeni plazmidi taşıyan bakteri artık <b>insülin</b> üretebilir. Şimdi bakterileri çoğalt: her bölünmede DNA\'ları da <b>eşlenir</b> (1. bölümü hatırla!).');
            controls();
            refresh();
          } else { F.x = 120; F.y = 110; }
        },
        update(dt) {
          if (!s.done) s.t += dt;
          if (Math.floor(s.t) !== s.lt) { s.lt = Math.floor(s.t); refresh(); }
          if (s.brokenT) {
            s.brokenT = Math.max(0, s.brokenT - dt);
            if (!s.brokenT) { s.strand = makeStrand(); s.cuts = []; G.say('Yeni DNA örneği geldi. Bu sefer insülin genini <b>bozmadan</b>, iki yanından kes ✂️'); }
          }
          if (s.phase === 'lift' || s.phase === 'plasmid' || s.phase === 'paste') s.lift = Math.min(1, s.lift + dt);
          if (s.phase === 'grow' && !s.done && G.down('KeyF')) {
            s.acc += dt;
            if (s.acc > 0.7) {
              s.acc = 0;
              s.n = Math.min(64, s.n * 2);
              G.sfx.pop();
              if (s.n >= 64) {
                s.done = true;
                G.say('Tank doldu: <b>64 bakteri</b> insülin üretiyor! 💉 Bir canlının genini başka bir canlıya aktarmaya <b>genetik mühendisliği</b>, canlıları kullanarak ürün elde etmeye <b>biyoteknoloji</b> denir. Bugün ilaç olarak kullanılan insülin böyle üretiliyor.');
                G.later(() => G.finish(Math.max(200, 1000 - s.wrong * 60 - s.broken * 150 - Math.max(0, s.t - 70) * 3)), 7000);
              }
            }
          }
        },
        draw(c) {
          c.fillStyle = '#10222a';
          c.fillRect(0, 0, G.W, G.H);
          c.fillStyle = 'rgba(120,255,200,0.05)';
          for (let y = 0; y < G.H; y += 24) c.fillRect(0, y, G.W, 1);
          const C = COL();
          if (s.phase === 'cut' || s.phase === 'lift') {
            G.text(c, 'İNSAN DNA\'SI (bir zincir)', X0, SY - 64, { size: 14, color: '#9fd8ef' });
            // gen bölgesi
            c.fillStyle = 'rgba(255,216,74,0.18)';
            c.fillRect(X0 + GENE[0] * W, SY - 40, (GENE[1] - GENE[0] + 1) * W, 100);
            G.text(c, 'İnsülin geni', X0 + ((GENE[0] + GENE[1] + 1) / 2) * W, SY + 78, { size: 14, align: 'center', color: '#ffd84a' });
            s.strand.forEach((b, i) => {
              const inFrag = i > OUT[0] && i <= OUT[1] && s.phase === 'lift';
              const x = X0 + i * W, y = SY - (inFrag ? s.lift * 80 : 0);
              c.fillStyle = C[b];
              c.fillRect(x + 1, y, W - 2, 30);
              G.text(c, b, x + W / 2, y + 21, { size: 13, align: 'center', shadow: false });
            });
            for (const ct of s.cuts) {
              c.fillStyle = ct === INNER ? '#ff2d2d' : '#ffffff';
              c.fillRect(X0 + (ct + 1) * W - 2, SY - 10, 4, 50);
            }
            if (s.phase === 'cut' && s.hover >= 0 && !s.brokenT) {
              const x = X0 + s.hover * W;
              c.strokeStyle = '#fff';
              c.lineWidth = 3;
              c.strokeRect(x - 1, SY - 4, 6 * W + 2, 38);
              // enzim
              c.fillStyle = '#c77dff';
              c.fillRect(x, SY - 46, 6 * W, 30);
              G.text(c, '✂️ GAATTC', x + 3 * W, SY - 25, { size: 13, align: 'center' });
            }
            G.panel(c, 40, 330, 880, 120);
            G.text(c, '✂️ Kesici enzim kuralı', 60, 360, { size: 15, color: '#ffd84a' });
            G.text(c, 'Bu enzim yalnızca G A A T T C dizisini tanır ve G ile A arasından keser.', 60, 390, { size: 14, bold: false });
            G.text(c, 'İnsülin genini bozmadan, iki yanından kesmelisin.', 60, 418, { size: 14, bold: false });
          } else {
            // bakteri
            c.fillStyle = '#2f8f5a';
            c.fillRect(530, 166, 320, 330);
            c.fillStyle = '#3fae6e';
            c.fillRect(540, 176, 300, 310);
            G.text(c, '🦠 Bakteri', 690, 200, { size: 14, align: 'center', color: '#e0ffe8' });
            // halka
            s.ring.forEach((b, i) => {
              const a = ang(i + 0.5);
              let r = RR;
              const x = RC.x + Math.cos(a) * r, y = RC.y + Math.sin(a) * r;
              c.fillStyle = C[b];
              c.fillRect(x - 10, y - 10, 20, 20);
              G.text(c, b, x, y + 5, { size: 12, align: 'center', shadow: false });
            });
            if (s.phase === 'plasmid' && s.rhover >= 0) {
              for (let k = 0; k < 6; k++) {
                const a = ang(s.rhover + k + 0.5);
                c.strokeStyle = '#fff';
                c.lineWidth = 3;
                c.strokeRect(RC.x + Math.cos(a) * RR - 12, RC.y + Math.sin(a) * RR - 12, 24, 24);
              }
            }
            G.text(c, 'Plazmid', RC.x, RC.y + 5, { size: 14, align: 'center', color: '#e0ffe8' });
            const ga = ang(RSITE + 1), gx = RC.x + Math.cos(ga) * RR, gy = RC.y + Math.sin(ga) * RR;
            if (s.ringOpen && s.phase === 'paste') {
              c.fillStyle = '#10222a';
              c.fillRect(gx - 4, gy - 14, 8, 28);
              c.strokeStyle = '#ffd84a';
              c.setLineDash([4, 4]);
              c.lineWidth = 2;
              c.strokeRect(gx - 30, gy - 24, 60, 48);
              c.setLineDash([]);
            }
            if (s.phase === 'grow') {
              c.fillStyle = '#ffd84a';
              c.fillRect(gx - 22, gy - 10, 44, 20);
              G.text(c, 'insülin geni', gx, gy - 16, { size: 11, align: 'center', color: '#ffd84a' });
            }
            // gen parçası
            if (s.phase === 'plasmid' || s.phase === 'paste') {
              const F = s.frag;
              G.text(c, 'İnsülin geni (sürüklenecek)', F.x, F.y - 14, { size: 12, color: '#ffd84a' });
              for (let i = OUT[0] + 1; i <= OUT[1]; i++) {
                const x = F.x + (i - OUT[0] - 1) * 12;
                c.fillStyle = C[s.strand[i]];
                c.fillRect(x, F.y, 11, 22);
              }
              c.strokeStyle = '#ffd84a';
              c.lineWidth = 2;
              c.strokeRect(F.x - 2, F.y - 2, (OUT[1] - OUT[0]) * 12 + 2, 26);
            }
            if (s.phase === 'plasmid') {
              G.panel(c, 40, 330, 460, 110);
              G.text(c, 'Halkadaki GAATTC dizisini bul ve tıkla.', 60, 366, { size: 14, bold: false });
              G.text(c, 'Halka saat yönünde okunur ↻', 60, 394, { size: 14, bold: false });
            }
            if (s.phase === 'grow') {
              G.panel(c, 30, 200, 480, 300);
              G.text(c, `🦠 Bakteri: ${s.n}`, 50, 230, { size: 16, color: '#8dff9a' });
              for (let i = 0; i < s.n; i++) {
                const x = 50 + (i % 16) * 28, y = 250 + Math.floor(i / 16) * 40;
                c.fillStyle = '#3fae6e';
                c.fillRect(x, y, 22, 30);
                c.fillStyle = '#ffd84a';
                c.fillRect(x + 7, y + 10, 8, 8);
              }
              G.text(c, 'İnsülin', 50, 432, { size: 14 });
              G.bar(c, 50, 442, 440, 20, s.n / 64, '#9fd8ef');
              G.text(c, `${Math.round((s.n / 64) * 100)}%`, 270, 480, { size: 14, align: 'center' });
            }
          }
        },
      };
    },
  });
})();

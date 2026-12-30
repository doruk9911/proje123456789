/* Madde 1 – Element Madeni: Periyodik sistem, metal / ametal / yarı metal / soy gaz */
(function () {
  'use strict';
  // [sembol, ad, sütun(1-18), periyot, tür, hal]   tür: m=metal a=ametal y=yarı metal s=soy gaz   hal: k/s/g
  const RAW = [
    ['H', 'Hidrojen', 1, 1, 'a', 'g'], ['He', 'Helyum', 18, 1, 's', 'g'],
    ['Li', 'Lityum', 1, 2, 'm', 'k'], ['Be', 'Berilyum', 2, 2, 'm', 'k'], ['B', 'Bor', 13, 2, 'y', 'k'], ['C', 'Karbon', 14, 2, 'a', 'k'],
    ['N', 'Azot', 15, 2, 'a', 'g'], ['O', 'Oksijen', 16, 2, 'a', 'g'], ['F', 'Flor', 17, 2, 'a', 'g'], ['Ne', 'Neon', 18, 2, 's', 'g'],
    ['Na', 'Sodyum', 1, 3, 'm', 'k'], ['Mg', 'Magnezyum', 2, 3, 'm', 'k'], ['Al', 'Alüminyum', 13, 3, 'm', 'k'], ['Si', 'Silisyum', 14, 3, 'y', 'k'],
    ['P', 'Fosfor', 15, 3, 'a', 'k'], ['S', 'Kükürt', 16, 3, 'a', 'k'], ['Cl', 'Klor', 17, 3, 'a', 'g'], ['Ar', 'Argon', 18, 3, 's', 'g'],
    ['K', 'Potasyum', 1, 4, 'm', 'k'], ['Ca', 'Kalsiyum', 2, 4, 'm', 'k'], ['Sc', 'Skandiyum', 3, 4, 'm', 'k'], ['Ti', 'Titanyum', 4, 4, 'm', 'k'],
    ['V', 'Vanadyum', 5, 4, 'm', 'k'], ['Cr', 'Krom', 6, 4, 'm', 'k'], ['Mn', 'Mangan', 7, 4, 'm', 'k'], ['Fe', 'Demir', 8, 4, 'm', 'k'],
    ['Co', 'Kobalt', 9, 4, 'm', 'k'], ['Ni', 'Nikel', 10, 4, 'm', 'k'], ['Cu', 'Bakır', 11, 4, 'm', 'k'], ['Zn', 'Çinko', 12, 4, 'm', 'k'],
    ['Ga', 'Galyum', 13, 4, 'm', 'k'], ['Ge', 'Germanyum', 14, 4, 'y', 'k'], ['As', 'Arsenik', 15, 4, 'y', 'k'], ['Se', 'Selenyum', 16, 4, 'a', 'k'],
    ['Br', 'Brom', 17, 4, 'a', 's'], ['Kr', 'Kripton', 18, 4, 's', 'g'],
  ];
  const EL = RAW.map(([sym, name, col, per, t, st]) => ({ sym, name, col, per, t, st }));
  const BY = Object.fromEntries(EL.map((e) => [e.sym, e]));
  const GRP = ['1A', '2A', '3B', '4B', '5B', '6B', '7B', '8B', '8B', '8B', '1B', '2B', '3A', '4A', '5A', '6A', '7A', '8A'];
  const TC = { m: '#6fa8dc', a: '#6fcf6a', y: '#e8b04a', s: '#c58be6' };
  const TN = { m: 'Metal', a: 'Ametal', y: 'Yarı metal', s: 'Soy gaz' };
  const GASCOL = { H: '#ffffff', N: '#ffffff', O: '#ffffff', F: '#f4f19a', Cl: '#c8ee7a', He: '#ffe0f0', Ne: '#ff7a3d', Ar: '#c9a2ff', Kr: '#e2e2ff' };
  const CW = 46, CH = 50, X0 = 66, Y0 = 150;
  const cellXY = (e) => [X0 + (e.col - 1) * CW, Y0 + (e.per - 1) * CH];
  const lighter = (e) => e.sym === 'He' || e.sym === 'Ne' || e.sym === 'H';

  // Siparişler: ihtiyaç duyulan özellikler + uygunluk kontrolü (uymazsa nedenini söyler)
  const ORDERS = [
    { icon: '⚡', who: 'Elektrikçi', need: 'Elektrik kablosu yapacağım. Elektriği iyi <b>iletmeli</b> ve çekince <b>tel</b> hâline gelebilmeli.',
      ok: (e) => (e.t === 'm' ? '' : e.t === 'y' ? 'Biraz iletiyor ama kırılgan, tel olmaz.' : 'Elektriği iletmiyor.') },
    { icon: '💡', who: 'Tabelacı', need: 'Renkli ışıklı tabelanın tüplerine, hiçbir maddeyle <b>tepkimeye girmeyen</b> bir <b>gaz</b> doldurulacak.',
      ok: (e) => (e.t === 's' ? '' : e.st !== 'g' ? 'Bu bir gaz değil.' : 'Bu gaz kolayca tepkimeye giriyor.') },
    { icon: '💻', who: 'Çip fabrikası', need: 'Bilgisayar çipi üreteceğiz: <b>parlak</b> ama <b>kırılgan</b>, elektriği <b>biraz</b> ileten (yarı iletken) bir katı.',
      ok: (e) => (e.t === 'y' ? '' : e.t === 'm' ? 'Çok iyi iletiyor ve dövülebiliyor, yarı iletken değil.' : 'Elektriği hiç iletmiyor.') },
    { icon: '🔥', who: 'Kibrit ustası', need: 'Kibrit ucu ve gübre için <b>mat</b>, <b>kırılgan</b>, elektriği <b>iletmeyen</b> bir <b>KATI</b> lazım.',
      ok: (e) => (e.t === 'a' && e.st === 'k' ? '' : e.t === 'a' ? 'Özellikleri yakın ama bu bir katı değil.' : e.t === 's' ? 'Bu bir gaz.' : 'Bu parlak ve elektriği iletiyor.') },
    { icon: '📍', who: 'Bor işletmesi', need: 'Ülkemiz dünya <b>bor</b> rezervinin yaklaşık %73\'üne sahip! 🇹🇷 Bor, <b>2. periyot</b> ve <b>3A grubunda</b>. Onu bul!',
      ok: (e) => (e.sym === 'B' ? '' : `Bu element ${e.per}. periyot, ${GRP[e.col - 1]} grubunda.`) },
    { icon: '🎈', who: 'Balon satıcısı', need: 'Bayram balonları için <b>havadan hafif</b>, yanmayan ve <b>tepkime vermeyen</b> bir gaz.',
      ok: (e) => (e.t === 's' && lighter(e) ? '' : e.t === 's' ? 'Tepkime vermiyor ama havadan ağır, balon uçmaz.' : e.sym === 'H' ? 'Havadan hafif ama çok kolay yanar, tehlikeli!' : 'Bu, tepkime vermeyen bir gaz değil.') },
    { icon: '🧪', who: 'Laboratuvar', need: 'Oda sıcaklığında <b>SIVI</b> hâlde bulunan tek ametali arıyoruz.',
      ok: (e) => (e.st === 's' ? '' : `Bu element oda sıcaklığında ${e.st === 'g' ? 'gaz' : 'katı'}.`) },
    { icon: '📍', who: 'Uçak fabrikası', need: 'Uçak gövdesi için hafif bir metal: <b>3. periyot</b>, <b>3A grubu</b>.',
      ok: (e) => (e.sym === 'Al' ? '' : `Bu element ${e.per}. periyot, ${GRP[e.col - 1]} grubunda.`) },
  ];

  function tests(e) {
    const gas = e.st === 'g', liq = e.st === 's';
    return [
      ['👀 Görünüş', gas ? (e.sym === 'F' || e.sym === 'Cl' ? 'Renkli gaz' : 'Renksiz gaz') : liq ? 'Koyu kırmızı sıvı' : e.t === 'm' || e.t === 'y' ? 'Parlak ✨' : 'Mat'],
      ['🔨 Dövme', gas || liq ? 'Dövülemez' : e.t === 'm' ? 'Yassılaşır, tel olur' : 'Kırılır, toz olur'],
      ['⚡ İletkenlik', e.t === 'm' ? 'İletir 💡' : e.t === 'y' ? 'Biraz iletir' : e.sym === 'C' ? 'İletmez (grafit istisna)' : 'İletmez'],
      ['🔥 Tepkime', e.t === 's' ? 'Tepkime vermez!' : 'Tepkimeye girer'],
    ];
  }

  G.LEVELS.push({
    id: 'element',
    unit: 'madde',
    no: 1,
    title: 'Element Madeni',
    topic: 'Periyodik Sistem',
    emoji: '⛏️',
    tile: 'stone',
    desc: 'Element bloklarını kaz, test et, siparişleri yetiştir. Madenin bir düzeni var!',
    card: {
      title: 'Periyodik Sistem',
      text: 'Elementler <b>periyodik sistemde</b> artan atom numarasına göre dizilir. Yatay sıralara <b>periyot</b> (7 tane), dikey sütunlara <b>grup</b> denir (A ve B grupları). Aynı gruptaki elementlerin kimyasal özellikleri benzerdir.<br><b>Metaller</b> (solda ve ortada): parlak, ısı ve elektriği iyi iletir, dövülerek tel ve levha olur. Cıva hariç oda sıcaklığında katıdır.<br><b>Ametaller</b> (sağda): mat, iletmez (grafit hariç), katıları kırılgandır; katı, sıvı (brom) ya da gaz olabilir.<br><b>Yarı metaller</b> (merdiven çizgisinde, B, Si, Ge, As...): parlak ama kırılgan, yarı iletkendir; bilgisayar çiplerinde kullanılır.<br><b>Soy gazlar</b> (8A): tepkimeye girmez, ışıklı tabelalarda ve balonlarda kullanılır.',
    },
    create() {
      const s = { ord: 0, mined: {}, seen: {}, bench: null, test: 0, mining: null, hover: null, mines: 0, state: 'play', reveal: -1, msgT: 0 };
      G.dbg = s; // test/hata ayıklama için
      const ui = G.ui;
      ui.clear();
      const gI = ui.group('⛏️ Madenci');
      ui.span(gI, 'Bir bloğa tıkla: kazar ve test edersin. Kazılmış (renkli) bloklar envanterindedir, tekrar tıklayınca bedavaya kullanırsın.', 'cnote');

      function refresh() {
        G.hudInfo(`📦 Sipariş ${Math.min(s.ord + 1, ORDERS.length)}/${ORDERS.length} · ⛏️ Kazılan: ${s.mines} · 🔍 Keşfedilen: ${Object.keys(s.seen).length}/${EL.length}`);
      }
      G.say('Hoş geldin madenci! ⛏️ Bu duvardaki her blok bir <b>element</b>. Müşteriler sipariş veriyor; uygun elementi kaz, tezgâhta test et ve teslim et. İpucu: <b>az kazarak</b> bulmaya çalış, madenin bir <b>düzeni</b> var!');
      refresh();

      function check(e) {
        const O = ORDERS[s.ord];
        const why = O.ok(e);
        if (!why) {
          G.sfx.ok();
          const [x, y] = cellXY(e);
          G.burst(x + CW / 2, y + CH / 2, 26, ['#ffd84a', TC[e.t], '#fff'], { speed: 160 });
          s.ord++;
          refresh();
          if (s.ord >= ORDERS.length) return win();
          const tip = [
            'Teslim edildi! ⚡ Renklenen bloklara bak: metaller nerede toplanıyor?',
            'Tabela parlıyor 💡 Bu gaz hiçbir maddeyle tepkimeye girmiyor. Yerine dikkat et: en sağ sütun!',
            'Harika! Yarı metallerin yeri dikkat çekici: metallerle ametallerin <b>arasındaki</b> merdiven çizgisinde.',
            'Teslim! Ametaller tablonun <b>sağ</b> tarafında. Katı, sıvı ya da gaz olabiliyorlar.',
            'Süper! <b>Periyot</b> = yatay sıra, <b>grup</b> = dikey sütun. Bor, Türkiye için çok değerli bir maden.',
            'Balonlar uçuyor 🎈 Tepkime vermeyen gazlar hep <b>en sağdaki sütunda</b>: 8A, soy gazlar!',
            'Brom bulundu! Oda sıcaklığında sıvı olan tek ametal.',
          ][s.ord - 1] || 'Teslim edildi!';
          G.say(`${tip} Sıradaki sipariş geldi 📦`);
        } else {
          G.sfx.fail();
          G.say(`<b>${e.name} (${e.sym})</b> bu sipariş için uygun değil: ${why} Envanterine kondu, belki sonra işe yarar.`);
        }
      }
      function win() {
        s.state = 'done';
        s.reveal = 0;
        G.say('Bütün siparişler tamam! 🎉 Şimdi tüm madeni aydınlatıyorum... Bak: <b>metaller</b> solda ve ortada, <b>ametaller</b> sağda, <b>yarı metaller</b> aralarındaki merdivende, <b>soy gazlar</b> en sağ sütunda. Benzer özellikteki elementler periyodik sistemde <b>yan yana</b> ya da <b>alt alta</b>!');
        const sc = Math.max(200, 1000 - 45 * Math.max(0, s.mines - ORDERS.length));
        G.later(() => G.finish(sc), 8000);
      }
      function select(e) {
        if (s.state !== 'play' || s.mining) return;
        if (s.mined[e.sym]) {
          s.bench = e; s.test = 4.5; G.sfx.click();
          check(e);
          return;
        }
        s.mining = { e, t: 0 };
        G.sfx.hit();
      }

      return {
        onPointer(x, y) {
          const e = EL.find((q) => { const [cx, cy] = cellXY(q); return x >= cx && x < cx + CW && y >= cy && y < cy + CH; });
          if (e) select(e);
        },
        onPointerMove(x, y) {
          s.hover = EL.find((q) => { const [cx, cy] = cellXY(q); return x >= cx && x < cx + CW && y >= cy && y < cy + CH; }) || null;
        },
        update(dt) {
          if (s.mining) {
            const m = s.mining;
            const before = Math.floor(m.t / 0.22);
            m.t += dt;
            if (Math.floor(m.t / 0.22) !== before && m.t < 0.66) G.sfx.hit();
            if (m.t >= 0.7) {
              const e = m.e;
              s.mining = null;
              s.mined[e.sym] = true;
              s.seen[e.sym] = true;
              s.mines++;
              const [cx, cy] = cellXY(e);
              G.burst(cx + CW / 2, cy + CH / 2, 20, ['#8a8a8a', '#6f6f6f', TC[e.t]], { speed: 140 });
              G.sfx.crack();
              s.bench = e;
              s.test = 0;
              s.pending = e;
              refresh();
            }
          }
          if (s.bench && s.test < 4.5) {
            const before = Math.floor(s.test);
            s.test += dt * 2.2;
            if (Math.floor(s.test) !== before && s.test < 4.2) G.sfx.click();
            if (s.test >= 4.5 && s.pending) { const e = s.pending; s.pending = null; check(e); }
          }
          if (s.reveal >= 0) s.reveal += dt * 14;
        },
        draw(c) {
          // mağara arka planı
          for (let x = 0; x < G.W; x += 40) for (let y = 0; y < G.H; y += 40) G.tile(c, (x * 7 + y * 3) % 11 === 0 ? 'rock' : 'stone', x, y, 40);
          c.fillStyle = 'rgba(10,10,20,0.45)';
          c.fillRect(0, 0, G.W, G.H);
          // meşaleler
          for (const tx of [22, 930]) {
            c.fillStyle = '#6b4423'; c.fillRect(tx, 200, 8, 30);
            const fl = 4 + Math.sin(G.time * 12 + tx) * 2;
            c.fillStyle = '#ffb02e'; c.fillRect(tx - 2, 190 - fl, 12, 12 + fl);
            c.fillStyle = '#fff3a0'; c.fillRect(tx + 1, 194 - fl / 2, 6, 6);
          }
          // sipariş paneli
          const O = ORDERS[Math.min(s.ord, ORDERS.length - 1)];
          G.panel(c, 16, 10, 640, 100, 0.82);
          if (s.state === 'play') {
            G.text(c, `${O.icon} Sipariş: ${O.who}`, 30, 36, { size: 18, color: '#ffd84a' });
            // HTML'siz satır kaydırma
            const plain = O.need.replace(/<[^>]+>/g, '');
            const words = plain.split(' ');
            let line = '', ly = 62;
            c.font = '15px "Trebuchet MS", Verdana, sans-serif';
            for (const w of words) {
              if (c.measureText(line + w).width > 600) { G.text(c, line, 30, ly, { size: 15, bold: false }); line = ''; ly += 21; }
              line += w + ' ';
            }
            G.text(c, line, 30, ly, { size: 15, bold: false });
          } else G.text(c, '🎉 Bütün siparişler teslim edildi!', 30, 66, { size: 22, color: '#ffd84a' });
          // açıklama
          G.panel(c, 668, 10, 276, 100, 0.82);
          ['m', 'a', 'y', 's'].forEach((t, i) => {
            const lx = 682 + (i % 2) * 132, ly = 28 + Math.floor(i / 2) * 26;
            c.fillStyle = TC[t]; c.fillRect(lx, ly, 16, 16);
            G.text(c, TN[t], lx + 22, ly + 13, { size: 14 });
          });
          G.text(c, '⬜ gri = henüz kazılmadı', 682, 98, { size: 12, bold: false, color: '#ddd' });
          // grup ve periyot başlıkları
          for (let i = 0; i < 18; i++) {
            const hi = s.hover && s.hover.col === i + 1;
            G.text(c, GRP[i], X0 + i * CW + CW / 2, Y0 - 8, { size: 12, align: 'center', color: hi ? '#ffd84a' : '#cfd6ff' });
          }
          for (let p = 1; p <= 4; p++) {
            const hi = s.hover && s.hover.per === p;
            G.text(c, `${p}`, X0 - 14, Y0 + (p - 1) * CH + 32, { size: 15, align: 'center', color: hi ? '#ffd84a' : '#cfd6ff' });
          }
          G.text(c, 'Grup →', X0 - 52, Y0 - 8, { size: 11, color: '#cfd6ff', bold: false });
          G.text(c, 'Periyot', X0 - 62, Y0 - 24, { size: 11, color: '#cfd6ff', bold: false });
          // hücreler
          EL.forEach((e, idx) => {
            const [x, y] = cellXY(e);
            const known = s.seen[e.sym] || (s.reveal >= 0 && s.reveal > idx);
            const mining = s.mining && s.mining.e === e;
            const sh = mining ? Math.sin(G.time * 60) * 2 : 0;
            if (known) {
              c.fillStyle = TC[e.t];
              c.fillRect(x + 1, y + 1, CW - 2, CH - 2);
              c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 1, y + 1, CW - 2, 5);
              c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 1, y + CH - 6, CW - 2, 5);
            } else {
              G.tile(c, 'stone', x + 1 + sh, y + 1, CW - 2, CH - 2);
              const r = G.rng(idx * 31 + 5);
              c.fillStyle = 'rgba(255,255,255,0.18)';
              for (let k = 0; k < 4; k++) c.fillRect(x + 6 + r() * (CW - 14), y + 6 + r() * (CH - 14), 4, 4);
              if (mining) {
                c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath();
                c.moveTo(x + 8, y + 10); c.lineTo(x + 22, y + 26 * s.mining.t); c.lineTo(x + 36, y + 40 * s.mining.t);
                c.stroke();
              }
            }
            const hv = s.hover === e && s.state === 'play';
            c.strokeStyle = hv ? '#ffd84a' : 'rgba(0,0,0,0.55)';
            c.lineWidth = hv ? 3 : 1.5;
            c.strokeRect(x + 1, y + 1, CW - 2, CH - 2);
            G.text(c, e.sym, x + CW / 2 + sh, y + 30, { size: 18, align: 'center', color: known ? '#14141c' : '#ffffff', shadow: !known });
            if (known) G.text(c, e.name.length > 7 ? e.name.slice(0, 6) + '.' : e.name, x + CW / 2, y + 44, { size: 9, align: 'center', color: '#14141c', shadow: false, bold: false });
          });
          // merdiven çizgisi (yarı metal sınırı) – sonunda görünür
          if (s.reveal > EL.length) {
            c.strokeStyle = '#ffd84a'; c.lineWidth = 4; c.beginPath();
            const sx = (col) => X0 + (col - 1) * CW, sy = (p) => Y0 + (p - 1) * CH;
            c.moveTo(sx(13), sy(2)); c.lineTo(sx(13), sy(3)); c.lineTo(sx(14), sy(3)); c.lineTo(sx(14), sy(5));
            c.stroke();
          }
          // kazma imleci
          if (s.mining) {
            const [x, y] = cellXY(s.mining.e);
            const a = Math.sin(s.mining.t * 28) * 0.8;
            c.save(); c.translate(x + CW + 6, y + 6); c.rotate(-0.6 + a);
            c.fillStyle = '#6b4423'; c.fillRect(-3, 0, 6, 30);
            c.fillStyle = '#9fd8ef'; c.fillRect(-16, -4, 32, 7); c.fillRect(-18, 0, 6, 5); c.fillRect(12, 0, 6, 5);
            c.restore();
          }
          if (s.hover && s.state === 'play') {
            const e = s.hover;
            G.text(c, `${e.per}. periyot · ${GRP[e.col - 1]} grubu${s.seen[e.sym] ? ' · ' + e.name : ''}`, 480, Y0 + 4 * CH + 18, { size: 14, align: 'center', color: '#ffd84a' });
          }
          // test tezgâhı
          G.panel(c, 16, 382, 928, 150, 0.85);
          const e = s.bench;
          if (!e) {
            G.text(c, '🧰 Test tezgâhı: kazdığın element burada test edilir.', 480, 462, { size: 16, align: 'center', color: '#ddd' });
            return;
          }
          // örnek
          const bx = 60, by = 420;
          c.fillStyle = '#5a3a1a'; c.fillRect(bx - 20, by + 76, 120, 12); // tezgâh
          if (e.st === 'g') {
            c.fillStyle = 'rgba(200,240,255,0.25)'; c.fillRect(bx, by, 80, 76);
            c.strokeStyle = '#dff'; c.lineWidth = 2; c.strokeRect(bx, by, 80, 76);
            const gc = GASCOL[e.sym] || '#fff';
            c.fillStyle = gc;
            const glow = e.t === 's' && s.test > 2 ? 0.75 : 0.35;
            c.globalAlpha = glow;
            for (let k = 0; k < 10; k++) c.fillRect(bx + 8 + ((k * 23 + G.time * 30) % 64), by + 10 + ((k * 17) % 56), 6, 6);
            c.globalAlpha = 1;
          } else if (e.st === 's') {
            c.fillStyle = 'rgba(200,240,255,0.25)'; c.fillRect(bx + 10, by + 10, 60, 66);
            c.fillStyle = '#8a1f12'; c.fillRect(bx + 12, by + 40, 56, 34);
            c.strokeStyle = '#dff'; c.lineWidth = 2; c.strokeRect(bx + 10, by + 10, 60, 66);
          } else {
            const shiny = e.t === 'm' || e.t === 'y';
            const flat = e.t === 'm' && s.test > 1.2;
            const broken = e.t !== 'm' && s.test > 1.2;
            const base = e.t === 'm' ? (e.sym === 'Cu' ? '#d9824a' : e.sym === 'Au' ? '#f5c518' : '#b8c2cc') : e.t === 'y' ? '#7f8a99' : e.sym === 'S' ? '#e8d44a' : e.sym === 'P' ? '#c94a3a' : '#3a3a3a';
            c.fillStyle = base;
            if (broken) for (let k = 0; k < 7; k++) c.fillRect(bx + 4 + k * 11, by + 62 + (k % 2) * 6, 9, 8);
            else if (flat) c.fillRect(bx - 10, by + 58, 100, 18);
            else c.fillRect(bx + 15, by + 20, 50, 56);
            if (shiny && !broken) {
              c.fillStyle = 'rgba(255,255,255,0.7)';
              const tw = (G.time * 2) % 3 < 0.4;
              if (flat) c.fillRect(bx, by + 60, 30, 4); else c.fillRect(bx + 20, by + 26, 10, 26);
              if (tw) G.text(c, '✨', bx + 62, by + 30, { size: 18, shadow: false });
            }
          }
          // çekiç animasyonu
          if (s.test > 0.6 && s.test < 1.5) {
            const a = Math.sin((s.test - 0.6) * 12);
            c.save(); c.translate(bx + 100, by + 20); c.rotate(-0.5 + a * 0.6);
            c.fillStyle = '#6b4423'; c.fillRect(-3, 0, 6, 40);
            c.fillStyle = '#777'; c.fillRect(-12, -10, 24, 14);
            c.restore();
          }
          G.text(c, `${e.sym}`, 210, 438, { size: 34, align: 'center', color: s.test >= 4.5 ? TC[e.t] : '#fff' });
          G.text(c, e.name, 210, 462, { size: 15, align: 'center' });
          G.text(c, `${e.per}. periyot · ${GRP[e.col - 1]}`, 210, 482, { size: 12, align: 'center', color: '#cfd6ff', bold: false });
          if (s.test >= 4.5) G.text(c, TN[e.t], 210, 508, { size: 17, align: 'center', color: TC[e.t] });
          // test sonuçları
          const T = tests(e);
          T.forEach(([k, v], i) => {
            const x = 290 + i * 160;
            G.text(c, k, x, 414, { size: 14, color: '#ffd84a' });
            if (s.test > i + 0.4) G.text(c, v, x, 440, { size: 14 });
            else G.text(c, '...', x, 440, { size: 14, color: '#888' });
          });
          // devre: pil + lamba
          const lx = 640, ly = 470;
          c.fillStyle = '#333'; c.fillRect(lx - 330, ly + 30, 60, 26);
          c.fillStyle = '#e74c3c'; c.fillRect(lx - 330, ly + 30, 14, 26);
          G.text(c, '🔋', lx - 312, ly + 50, { size: 14, shadow: false });
          c.strokeStyle = '#d9824a'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(lx - 270, ly + 43); c.lineTo(lx - 140, ly + 43); c.stroke();
          c.beginPath(); c.moveTo(lx - 110, ly + 43); c.lineTo(lx - 20, ly + 43); c.lineTo(lx - 20, ly + 30); c.stroke();
          c.fillStyle = TC[e.t]; c.fillRect(lx - 142, ly + 36, 34, 14);
          G.text(c, e.sym, lx - 125, ly + 47, { size: 10, align: 'center', color: '#111', shadow: false });
          const lit = s.test > 2.4 ? (e.t === 'm' ? 1 : e.t === 'y' ? 0.35 : 0) : 0;
          if (lit) { c.fillStyle = `rgba(255,240,120,${0.35 * lit})`; c.beginPath(); c.arc(lx - 20, ly + 16, 26, 0, 7); c.fill(); }
          c.fillStyle = lit ? `rgba(255,${200 + 55 * lit},80,1)` : '#666';
          c.beginPath(); c.arc(lx - 20, ly + 18, 11, 0, 7); c.fill();
          G.text(c, lit === 1 ? 'Lamba parlak' : lit ? 'Lamba sönük' : s.test > 2.4 ? 'Lamba yanmadı' : '', lx + 4, ly + 22, { size: 12, bold: false });
          // soy gaz ateş testi
          if (s.test > 3.3) G.text(c, e.t === 's' ? '🔥 → 😴 hiçbir şey olmadı' : e.st === 'g' ? '🔥 → 💥 tepkime!' : '🔥 → ⚗️ tepkime!', 800, 500, { size: 14, align: 'center' });
        },
      };
    },
  });
})();

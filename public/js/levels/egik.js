/* Mevsimler 2 – Eğik Dünya: Eksen eğikliği + dolanma → mevsimler; yarımkürelerde zıt mevsimler */
(function () {
  'use strict';
  const D2R = Math.PI / 180;
  const O = { x: 270, y: 300 }, RX = 205, RY = 125;
  const SUN = { x: O.x + 22, y: O.y };
  const CC = { x: 790, y: 300 }, R = 132;
  const NORTH = 40, SOUTH = -35;
  const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  G.LEVELS.push({
    id: 'egik',
    unit: 'mevsim',
    no: 2,
    title: 'Eğik Dünya',
    topic: 'Mevsimlerin Oluşumu',
    emoji: '🌍',
    tile: 'leaves',
    desc: 'Dünya\'yı Güneş\'in etrafında sürükle, köylere istedikleri mevsimi getir.',
    card: {
      title: 'Mevsimler Nasıl Oluşur?',
      text: 'Mevsimler, Dünya\'nın dönme ekseninin yaklaşık <b>23,5° eğik</b> olması ve Dünya\'nın <b>Güneş etrafında dolanması</b> ile oluşur.<br>Güneş\'e uzaklık mevsimleri belirlemez: Kuzeyde kış yaşanırken Dünya Güneş\'e daha yakındır!<br>Kuzey ve güney yarım kürede mevsimler <b>terstir</b>.<br><b>21 Haziran:</b> kuzeyde en uzun gündüz · <b>21 Aralık:</b> en kısa gündüz · <b>21 Mart ve 23 Eylül:</b> her yerde gece ile gündüz eşit (ekinoks).',
    },
    create() {
      const s = { th: Math.PI / 2, tilt: 23.5, task: 0, okT: 0, t: 0, drag: false, travel: 0, state: 'play', scores: [] };
      const delta = () => -s.tilt * Math.cos(s.th);
      const tanc = (v) => Math.tan(Math.max(-89, Math.min(89, v)) * D2R);
      const dayHours = (phi) => {
        const x = Math.max(-1, Math.min(1, -tanc(phi) * tanc(delta())));
        return (24 * Math.acos(x)) / Math.PI;
      };
      const noonElev = (phi) => 90 - Math.abs(phi - delta());
      const temp = (phi) => Math.round(-8 + 0.55 * noonElev(phi) + 1.2 * (dayHours(phi) - 12));
      function season(phi) {
        if (s.tilt < 1) return 'Mevsim yok';
        const k = (Math.sign(phi) * delta()) / s.tilt;
        if (k > 0.6) return 'Yaz';
        if (k < -0.6) return 'Kış';
        return Math.sign(phi) * Math.sin(s.th) > 0 ? 'İlkbahar' : 'Sonbahar';
      }
      const SE = { Yaz: '☀️', Kış: '❄️', İlkbahar: '🌱', Sonbahar: '🍂', 'Mevsim yok': '➖' };
      function dateStr() {
        let d = Math.round((((s.th - Math.PI) / (2 * Math.PI)) * 365 + 365 * 2) % 365); // 21 Haziran'dan sonraki gün
        let doy = (171 + d) % 365; // 21 Haziran = yılın 172. günü
        let m = 0;
        while (doy >= MDAYS[m]) { doy -= MDAYS[m]; m++; }
        return `${doy + 1} ${MONTHS[m]}`;
      }
      const dist = () => 149.6 - 2.5 * Math.cos(s.th);

      const TASKS = [
        { goal: "Kuzey Köyü'ne yaz getir ☀️", say: '<b>Kuzey Köyü</b> yaz istiyor! ☀️ Soldaki Dünya\'yı fareyle (ya da ◀ ▶ ile) yörüngede sürükle. Sağda Dünya\'yı yakından görüyorsun.', ok: () => season(NORTH) === 'Yaz',
          win: 'Kuzey Köyü\'nde yaz! Kuzey yarım küre Güneş\'e doğru eğik: ışınlar dike yakın geliyor ve gündüzler uzun.' },
        { goal: "Kuzey Köyü'ne kış getir ❄️", say: 'Şimdi <b>Kuzey Köyü\'ne kış</b> getir! ❄️ Sol üstteki <b>Güneş\'e uzaklığa</b> da göz at.', ok: () => season(NORTH) === 'Kış',
          win: 'Dikkat ettin mi? 😮 Kuzeyde kış varken Dünya Güneş\'e <b>daha yakın</b> (147 milyon km)! Demek ki mevsimleri uzaklık değil, <b>eksen eğikliği</b> belirliyor.' },
        { goal: "Güney Köyü'ne yaz getir ☀️", say: '<b>Güney Köyü</b> yaz istiyor! ☀️', ok: () => season(SOUTH) === 'Yaz',
          win: 'Aynı anda kuzeyde kış, güneyde yaz! Yarım kürelerde mevsimler <b>terstir</b>. Avustralya\'da yılbaşı yazın kutlanır. 🏖️' },
        { goal: "Gece ile gündüz eşit olsun ⚖️", say: 'Her iki köyde de <b>gece ile gündüz eşit</b> (12 saat) olsun. Köylerin gündüz sürelerine bak!', ok: () => s.tilt >= 1 && Math.abs(delta()) < 1.5,
          win: 'Ekinoks! 21 Mart ve 23 Eylül\'de Güneş ışınları Ekvator\'a dik gelir, her yerde gece ile gündüz eşittir.' },
        { goal: "Eğikliği 0° yap, çeyrek tur döndür 🔄", say: 'Uzay kazası! 🚀 Artık <b>eksen eğikliğini</b> değiştirebilirsin. Eğikliği <b>0°</b> yap, sonra Dünya\'yı yörüngede en az <b>çeyrek tur</b> döndür. Ne değişiyor?', tilt: true,
          ok: () => s.tilt < 0.5 && s.travel > Math.PI / 2,
          win: 'Eksen eğik olmasaydı <b>mevsimler olmazdı</b>! Işınlar her gün aynı açıyla gelir, gündüzler hep 12 saat olurdu. Neyse ki Dünya\'mız 23,5° eğik. 🌍' },
      ];

      const ui = G.ui;
      ui.clear();
      const gM = ui.group('🌍 Dünya\'yı yörüngede gezdir (← → tuşları da olur)');
      ui.hold(gM, '◀ Geri', 'ArrowLeft');
      ui.hold(gM, 'İleri ▶', 'ArrowRight', 'go');
      const gT = ui.group('📐 Eksen eğikliği (↑ ↓)');
      ui.hold(gT, '− Azalt', 'ArrowDown');
      ui.hold(gT, '+ Artır', 'ArrowUp');
      gT.parentElement.style.display = 'none';

      function refresh() {
        G.hudInfo(`🎯 Görev <b>${Math.min(s.task + 1, TASKS.length)}/${TASKS.length}</b> · 📅 ${dateStr()} · 📐 Eğiklik: <b>${G.fmt(s.tilt, 1)}°</b>`);
      }
      refresh();
      G.say(TASKS[0].say);

      function move(dth) {
        s.th = (s.th + dth + Math.PI * 4) % (Math.PI * 2);
        if (s.tilt < 0.5) s.travel += Math.abs(dth);
      }

      return {
        onPointer(x, y) {
          if (x > 545) return;
          const nx = (x - O.x) / RX, ny = (y - O.y) / RY;
          const rr = Math.hypot(nx, ny);
          if (rr > 0.55 && rr < 1.45) {
            s.drag = true;
            this.onPointerMove(x, y);
          }
        },
        onPointerMove(x, y) {
          if (!s.drag) return;
          const a = (Math.atan2((y - O.y) / RY, (x - O.x) / RX) + Math.PI * 2) % (Math.PI * 2);
          let d = a - s.th;
          if (d > Math.PI) d -= Math.PI * 2;
          if (d < -Math.PI) d += Math.PI * 2;
          move(d);
        },
        onPointerUp() { s.drag = false; },
        update(dt) {
          s.t += dt;
          const dir = (G.down('ArrowRight', 'KeyD') ? 1 : 0) - (G.down('ArrowLeft', 'KeyA') ? 1 : 0);
          if (dir) move(dir * 1.0 * dt);
          if (TASKS[s.task] && TASKS[s.task].tilt) {
            const td = (G.down('ArrowUp', 'KeyW') ? 1 : 0) - (G.down('ArrowDown', 'KeyS') ? 1 : 0);
            if (td) {
              s.tilt = Math.max(0, Math.min(40, s.tilt + td * 12 * dt));
              if (s.tilt >= 0.5) s.travel = 0;
            }
          }
          if (Math.floor(s.t * 5) !== Math.floor((s.t - dt) * 5)) refresh();
          if (s.state !== 'play') return;
          const T = TASKS[s.task];
          const moving = s.drag || dir;
          if (T.ok() && !moving) s.okT += dt;
          else s.okT = 0;
          if (s.okT > 0.7) {
            s.state = 'win';
            s.okT = 0;
            G.sfx.ok();
            const e = { x: O.x + RX * Math.cos(s.th), y: O.y + RY * Math.sin(s.th) };
            G.burst(e.x, e.y, 26, ['#ffd84a', '#8dff9a', '#ffffff'], { speed: 150 });
            s.scores.push(Math.max(100, 200 - 6 * Math.max(0, s.t - 10)));
            G.say('✅ ' + T.win);
            G.later(() => {
              s.task++;
              s.t = 0;
              if (s.task >= TASKS.length) {
                G.finish(Math.min(1000, s.scores.reduce((a, b) => a + b, 0)));
                return;
              }
              s.state = 'play';
              if (TASKS[s.task].tilt) { gT.parentElement.style.display = ''; s.travel = 0; }
              G.say(TASKS[s.task].say);
              refresh();
            }, 4200);
          }
        },
        draw(c) {
          // uzay
          c.fillStyle = '#0b1026';
          c.fillRect(0, 0, G.W, G.H);
          const r = G.rng(5);
          for (let i = 0; i < 90; i++) {
            c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`;
            const sz = r() < 0.15 ? 3 : 2;
            c.fillRect(r() * G.W, r() * G.H, sz, sz);
          }
          // yörünge
          c.strokeStyle = 'rgba(255,255,255,0.35)';
          c.setLineDash([6, 6]);
          c.lineWidth = 2;
          c.beginPath(); c.ellipse(O.x, O.y, RX, RY, 0, 0, Math.PI * 2); c.stroke();
          c.setLineDash([]);
          const marks = [[Math.PI, '21 Haziran'], [Math.PI * 1.5, '23 Eylül'], [0, '21 Aralık'], [Math.PI * 0.5, '21 Mart']];
          for (const [a, txt] of marks) {
            const mx = O.x + (RX + 38) * Math.cos(a), my = O.y + (RY + 26) * Math.sin(a);
            G.text(c, txt, mx, my + 4, { size: 12, align: 'center', color: '#9fb4d8' });
          }
          // güneş
          const pulse = Math.sin(G.time * 3) * 3;
          c.fillStyle = 'rgba(255,200,60,0.25)';
          c.fillRect(SUN.x - 42 - pulse, SUN.y - 42 - pulse, 84 + pulse * 2, 84 + pulse * 2);
          c.fillStyle = '#ffcc33';
          c.fillRect(SUN.x - 30, SUN.y - 30, 60, 60);
          c.fillStyle = '#fff1a8';
          c.fillRect(SUN.x - 18, SUN.y - 18, 36, 36);
          // dünya (küçük)
          const ex = O.x + RX * Math.cos(s.th), ey = O.y + RY * Math.sin(s.th);
          const sa = Math.atan2(SUN.y - ey, SUN.x - ex);
          c.fillStyle = '#16294d';
          c.beginPath(); c.arc(ex, ey, 18, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#3d8fd6';
          c.beginPath(); c.arc(ex, ey, 18, sa - Math.PI / 2, sa + Math.PI / 2); c.fill();
          const ax = Math.sin(s.tilt * D2R), ay = -Math.cos(s.tilt * D2R);
          c.strokeStyle = '#ff6b6b';
          c.lineWidth = 3;
          c.beginPath(); c.moveTo(ex - ax * 30, ey - ay * 30); c.lineTo(ex + ax * 30, ey + ay * 30); c.stroke();
          G.text(c, 'K', ex + ax * 38, ey + ay * 38 + 5, { size: 12, align: 'center', color: '#ff9b9b' });
          if (s.drag) { c.strokeStyle = '#ffd84a'; c.lineWidth = 2; c.strokeRect(ex - 24, ey - 24, 48, 48); }
          // bilgi
          G.panel(c, 10, 10, 250, 70);
          G.text(c, `📅 ${dateStr()}`, 22, 34, { size: 15, color: '#ffd84a' });
          G.text(c, `Güneş'e uzaklık: ${G.fmt(dist(), 1)} milyon km`, 22, 56, { size: 13 });
          G.text(c, dist() < 148 ? '(en yakın dönem)' : dist() > 151.2 ? '(en uzak dönem)' : '', 22, 73, { size: 11, color: '#9fb4d8', bold: false });

          // yakın görünüm
          G.panel(c, 552, 10, 398, 430, 0.5);
          G.text(c, 'YAKINDAN DÜNYA', 751, 32, { size: 13, align: 'center', color: '#ffd84a' });
          c.strokeStyle = 'rgba(255,220,80,0.8)';
          c.lineWidth = 2;
          for (let i = -4; i <= 4; i++) {
            const yy = CC.y + i * 30;
            const xEnd = CC.x - Math.sqrt(Math.max(0, R * R - (i * 30) ** 2)) - 4;
            c.beginPath(); c.moveTo(562, yy); c.lineTo(xEnd, yy); c.stroke();
            c.beginPath(); c.moveTo(xEnd, yy); c.lineTo(xEnd - 7, yy - 4); c.lineTo(xEnd - 7, yy + 4); c.closePath(); c.fillStyle = 'rgba(255,220,80,0.8)'; c.fill();
          }
          c.fillStyle = '#16294d';
          c.beginPath(); c.arc(CC.x, CC.y, R, 0, Math.PI * 2); c.fill();
          c.save();
          c.beginPath(); c.rect(CC.x - R - 2, CC.y - R - 2, R + 2, 2 * R + 4); c.clip();
          c.fillStyle = '#3d8fd6';
          c.beginPath(); c.arc(CC.x, CC.y, R, 0, Math.PI * 2); c.fill();
          c.restore();
          const dl = delta();
          const A = { x: -Math.sin(dl * D2R), y: -Math.cos(dl * D2R) };
          const Pp = { x: -Math.cos(dl * D2R), y: Math.sin(dl * D2R) };
          // ekvator
          c.strokeStyle = 'rgba(255,255,255,0.35)';
          c.setLineDash([4, 4]);
          c.beginPath(); c.moveTo(CC.x - Pp.x * R, CC.y - Pp.y * R); c.lineTo(CC.x + Pp.x * R, CC.y + Pp.y * R); c.stroke();
          c.setLineDash([]);
          // eksen
          c.strokeStyle = '#ff6b6b';
          c.lineWidth = 4;
          c.beginPath(); c.moveTo(CC.x - A.x * (R + 24), CC.y - A.y * (R + 24)); c.lineTo(CC.x + A.x * (R + 24), CC.y + A.y * (R + 24)); c.stroke();
          G.text(c, 'K', CC.x + A.x * (R + 36), CC.y + A.y * (R + 36) + 5, { size: 14, align: 'center', color: '#ff9b9b' });
          G.text(c, 'G', CC.x - A.x * (R + 36), CC.y - A.y * (R + 36) + 5, { size: 14, align: 'center', color: '#ff9b9b' });
          // köy enlemleri
          for (const [phi, name, col] of [[NORTH, 'Kuzey Köyü', '#ffd84a'], [SOUTH, 'Güney Köyü', '#8dff9a']]) {
            const cx = CC.x + A.x * R * Math.sin(phi * D2R), cy = CC.y + A.y * R * Math.sin(phi * D2R);
            const hl = R * Math.cos(phi * D2R);
            const at = (sv) => ({ x: cx + Pp.x * hl * sv, y: cy + Pp.y * hl * sv });
            const a1 = at(-1), a2 = at(1);
            c.strokeStyle = 'rgba(10,20,40,0.9)';
            c.lineWidth = 5;
            c.beginPath(); c.moveTo(a1.x, a1.y); c.lineTo(a2.x, a2.y); c.stroke();
            const s0 = Math.cos((dayHours(phi) / 24) * Math.PI);
            const b1 = at(s0);
            c.strokeStyle = col;
            c.beginPath(); c.moveTo(b1.x, b1.y); c.lineTo(a2.x, a2.y); c.stroke();
            c.fillStyle = col;
            c.fillRect(a2.x - 6, a2.y - 6, 12, 12);
            G.text(c, name, a2.x - 10, a2.y + (phi > 0 ? -12 : 24), { size: 12, align: 'right', color: col });
          }
          G.text(c, 'Gündüz ☀', CC.x - R + 8, CC.y - R - 14, { size: 12, color: '#ffe08a' });
          G.text(c, 'Gece ☾', CC.x + R - 8, CC.y - R - 14, { size: 12, align: 'right', color: '#9fb4d8' });
          // köy panelleri
          const villages = [[NORTH, 'Kuzey Köyü', '#ffd84a', 552], [SOUTH, 'Güney Köyü', '#8dff9a', 755]];
          for (const [phi, name, col, px] of villages) {
            const se = season(phi);
            G.panel(c, px, 446, 195, 86, 0.85);
            G.text(c, `${name}: ${SE[se]} ${se}`, px + 10, 466, { size: 13, color: col });
            G.text(c, `Öğlen Güneş: ${Math.round(noonElev(phi))}° yükseklikte`, px + 10, 485, { size: 11, bold: false });
            G.text(c, `Gündüz: ${G.fmt(dayHours(phi), 1)} saat`, px + 10, 502, { size: 11, bold: false });
            G.text(c, `Sıcaklık: ${temp(phi)}°C`, px + 10, 520, { size: 12, color: temp(phi) > 25 ? '#ffb38a' : temp(phi) < 8 ? '#bfe3ff' : '#fff' });
          }
          // görev
          const T = TASKS[Math.min(s.task, TASKS.length - 1)];
          G.panel(c, 10, 470, 530, 60, 0.8);
          G.text(c, '🎯 Görev: ' + T.goal, 22, 505, { size: 16, color: '#ffd84a' });
          if (s.okT > 0) G.bar(c, 22, 514, 506, 6, s.okT / 0.7, '#2ecc71');
        },
      };
    },
  });
})();

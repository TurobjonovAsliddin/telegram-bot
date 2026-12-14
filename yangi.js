// HEAT ANSOR: mato (rulon + metr), sumka ro'yxati va menyu rasmlari.
// index.html ichida asosiy <script> dan KEYIN ulanadi va eski funksiyalarni almashtiradi.
(() => {
  const css = document.createElement('style');
  css.textContent = `
  .mcard .ph{position:absolute;top:0;right:0;width:44%;height:100%;object-fit:cover;-webkit-mask-image:linear-gradient(90deg,transparent,#000 45%);mask-image:linear-gradient(90deg,transparent,#000 45%);pointer-events:none}
  .mcard h3,.mcard p,.mcard small{position:relative;z-index:1;text-shadow:0 1px 6px #0009}
  .mcard p{max-width:58%}
  .mcard .go{z-index:1;background:#0008}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .two small{display:block;margin-bottom:4px;color:var(--mute)}`;
  document.head.appendChild(css);

  const rasm = {mc1: 'xomashyo.jpg?v=1', mc2: 'tayyor.jpg?v=1', mc3: 'mato.jpg?v=1'};
  const bosh = () => (data && data.mato) || {stock: [], products: [], report: [], daily: []};
  const son = s => Number(String(s).replace(/\s/g, '').replace(',', '.') || 0);

  // Har bir mato bitta qator: rulon va metr birga
  function matolar() {
    const m = bosh(), map = new Map();
    (m.products || []).forEach(p => { if (!map.has(p.n)) map.set(p.n, {n: p.n, g: p.g || 'Рангли', rulon: 0, metr: 0, low: false, i: -1}); });
    (m.stock || []).forEach((x, i) => {
      const o = map.get(x.n); if (!o) return;
      o[x.u] = x.q; o.low = o.low || x.low; if (x.u === 'rulon') o.i = i;
    });
    return [...map.values()];
  }
  const ikki = (a, b) => '<div class="two"><label><small>Rulon soni</small><input id="' + a + '" inputmode="decimal" placeholder="0"></label>' +
    '<label><small>Mato metri</small><input id="' + b + '" inputmode="decimal" placeholder="0"></label></div>';
  const togri = x => x >= 0 && isFinite(x);

  actions.mproduct = () => modal('Yangi mato', '<input id="f1" placeholder="Nomi, masalan: 170x140 бязь қора">' +
    '<select id="f2"><option value="Рангли">Рангли мато</option><option value="Хом">Хом мато</option></select>' + ikki('f3', 'f4'),
    'Qo‘shish', () => {
      const r = son(val('f3')), m = son(val('f4'));
      return val('f1') && togri(r) && togri(m) && {a: 'matoproduct', name: val('f1'), group: val('f2'), rulon: r, metr: m};
    });

  matoForm = function (type, preName) {
    const list = matolar();
    if (!list.length) {
      modal('Mato', '<div class="pad">Mato mahsuloti yo‘q. ' + (data.admin ? '«Mahsulot» tugmasi bilan qo‘shing.' : 'Rahbar qo‘shadi.') + '</div>', 'OK', () => null);
      $('yes').remove(); return;
    }
    const opts = g => '<optgroup label="' + g + ' мато">' + list.map((p, i) => p.g === g ? '<option value="' + i + '">' + esc(p.n) + '</option>' : '').join('') + '</optgroup>';
    modal(type === 'kirim' ? 'Kirim · Mato' : 'Chiqim · Mato',
      '<select id="f1"><option value="">Matoni tanlang</option>' + opts('Хом') + opts('Рангли') + '</select><div class="item" id="qol" hidden></div>' + ikki('f2', 'f3'),
      'Saqlash', () => {
        const p = list[val('f1') === '' ? -1 : val('f1')], r = son(val('f2')), m = son(val('f3'));
        return p && togri(r) && togri(m) && r + m > 0 && {a: 'mato', type, name: p.n, rulon: r, metr: m};
      });
    const show = () => {
      const p = list[val('f1') === '' ? -1 : val('f1')];
      $('qol').hidden = !p;
      if (p) $('qol').textContent = 'Qoldiq: ' + num(p.rulon) + ' rulon · ' + num(p.metr) + ' metr';
    };
    $('f1').onchange = show;
    const i = list.findIndex(p => p.n === preName);
    if (i >= 0) { $('f1').value = String(i); show(); }
  };

  const qator = p => '<button class="item' + (p.low ? ' low' : '') + '" data-mp="' + p.i + '"><span>' + esc(p.n) +
    '<small>' + esc(p.g) + (p.low ? ' · Kam qoldi' : '') + '</small></span><b>' + num(p.rulon) + ' rulon<small>' + num(p.metr) + ' metr</small></b></button>';

  matoHtml = function () {
    const list = matolar(), low = list.filter(x => x.low), a = data.admin;
    const jami = k => num(list.reduce((s, x) => s + x[k], 0));
    const h = '<div class="hero">Mato · ' + list.length + ' xil<b>' + jami('metr') + ' metr</b>' + jami('rulon') + ' rulon</div>' +
      '<div class="grid">' + act('mkirim', 'Kirim', '↓') + act('mchiqim', 'Chiqim', '↑') + act('mqaytar', 'Qaytarish', '↺') + (a ? act('mproduct', 'Mahsulot', '+') : '') + '</div>';
    if (bosh().error) return h + '<div class="item">Mato fayli ochilmadi: ' + esc(bosh().error) + '</div>';
    return h + '<h2>Kam qolganlar</h2>' + (low.map(qator).join('') || '<div class="item">Hammasi yetarli</div>');
  };
  matoList = () => matolar().filter(x => x.n.toLowerCase().includes(query)).map(qator).join('') || '<div class="item">Topilmadi</div>';

  matoReportHtml = function () {
    const rep = bosh().report || [];
    const cell = n => '<td>' + (n ? num(n) : '') + '</td>';
    const jadval = g => {
      const rows = matolar().filter(p => p.g === g).map(p => {
        const u = k => rep.find(x => x.n === p.n && x.u === k) || {};
        const r = u('rulon'), m = u('metr');
        return {n: p.n, v: [r.open, m.open, r.kirim, m.kirim, r.chiqim, m.chiqim, r.end, m.end].map(x => x || 0)};
      });
      const jami = [0, 1, 2, 3, 4, 5, 6, 7].map(i => rows.reduce((s, x) => s + x.v[i], 0));
      const tr = (n, v) => '<tr><td class="nm">' + esc(n) + '</td>' + v.map(cell).join('') + '</tr>';
      return '<h2>' + g + ' мато хисоботи</h2><div class="card"><table><tr><th class="nm" rowspan="2">Махсулот номи</th>' +
        ['Ой бошига қолдиқ', 'Келган (ойлик)', 'Ишлатилган (ойлик)', 'Қолдиқ'].map(t => '<th colspan="2">' + t + '</th>').join('') +
        '</tr><tr>' + '<th>рулон</th><th>метр</th>'.repeat(4) + '</tr>' + rows.map(x => tr(x.n, x.v)).join('') + tr('жами', jami) + '</table></div>';
    };
    return (data.admin ? '<div class="seg"><button class="lime" data-do="mfile">Excel hisobot</button></div>' : '') + jadval('Хом') + jadval('Рангли');
  };

  // ---------- Eko sumka: kod va tavsif ----------
  tayyorList = function () {
    const t = data.tayyor || {stock: []};
    const rows = t.stock.map((x, i) => ({x, i})).filter(({x}) => x.q !== 0 && (x.n + ' ' + x.s + ' ' + x.g).toLowerCase().includes(query));
    return rows.map(({x, i}) => '<button class="item' + (x.q < 0 ? ' low' : '') + '" data-tp="' + i + '"><span>' + esc(x.n) +
      '<small>' + esc(x.s) + ' · ' + esc(x.g) + '</small></span><b>' + num(x.q) + ' dona</b></button>').join('') || '<div class="item">Topilmadi</div>';
  };
  const eskiForm = tayyorForm;
  tayyorForm = function (type) {
    eskiForm(type);
    const cfg = (data.tayyor || {}).cfg || [];
    if (!cfg.length || !$('f2')) return;
    [...$('f1').options].forEach((o, i) => { o.textContent = cfg[i].n + ' — ' + cfg[i].sizes[0]; });
    $('f2').style.display = 'none';
    $('f1').insertAdjacentHTML('beforebegin', '<input id="f0" placeholder="Kod yoki rang bo‘yicha qidirish">');
    $('f0').oninput = () => {
      const q = $('f0').value.trim().toLowerCase();
      const i = q ? cfg.findIndex(p => p.n.toLowerCase() === q) : -1;
      const j = i >= 0 ? i : cfg.findIndex(p => (p.n + ' ' + p.sizes[0]).toLowerCase().includes(q));
      if (q && j >= 0) { $('f1').value = String(j); $('f1').onchange(); }
    };
  };

  // 3D: har bir mato bir marta joylashadi
  threeData = function () {
    const m = (bosh().stock || []).filter(x => x.u === 'rulon'), places = Object.assign({}, data.places || {}), order = [1, 3, 5, 7, 9, 2, 4, 6, 8, 10];
    m.slice(0, 10).forEach((x, i) => { places[x.n] = 'A-03-03-' + (order[i] < 10 ? '0' : '') + order[i]; });
    return Object.assign({}, data, {places, stock: data.stock.concat(m.map(x => ({n: x.n, u: x.u, q: x.q, low: x.low, m: true})))});
  };

  // Menyu kartalariga rasmlar
  const eskiDraw = draw;
  draw = function () {
    eskiDraw();
    if (!data || page !== 'menu') return;
    Object.keys(rasm).forEach(cls => {
      const c = document.querySelector('.mcard.' + cls); if (!c) return;
      const img = document.createElement('img');
      img.className = 'ph'; img.alt = ''; img.src = rasm[cls];
      img.onload = () => { const ic = c.querySelector('.ic'); if (ic) ic.remove(); };   // rasm yuklanmasa belgi qoladi
      img.onerror = () => img.remove();
      c.prepend(img);
    });
    const mato = matolar(), kam = mato.filter(x => x.low).length, s = document.querySelector('.mcard.mc3 small');
    if (s) s.textContent = mato.length + ' xil' + (kam ? ' · ' + kam + ' tasi kam' : '');
  };
  if (data) draw();
})();

// ===== Yozuvlar menyu ustiga chiqmasin =====
document.head.insertAdjacentHTML('beforeend', `<style>
nav{z-index:4}
.kpi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.kpi div{border-radius:20px;padding:14px;color:#fff}.kpi b{display:block;font-size:22px;margin-top:4px}
.ustun{display:flex;align-items:flex-end;gap:3px;height:120px;margin-top:10px}
.ustun span{flex:1;display:flex;align-items:flex-end;gap:1px;height:100%}
.ustun i{flex:1;border-radius:4px 4px 0 0;animation:osish .8s both;transform-origin:bottom}
@keyframes osish{from{transform:scaleY(0)}}
.box{background:var(--card);border-radius:20px;padding:14px;margin-bottom:8px}
#anim{position:absolute;inset:0;width:100%;height:100%}
</style>`);

// ===== Dashboard =====
(() => {
  ['xom', 'tayyor', 'mato'].forEach(s => NAVS[s].splice(4, 0, ['d_' + s, '📊']));
  const RANG = ['#2b4fb0', '#2e9e5b', '#8a3ffc', '#d9622b'];
  const jam = a => a.reduce((s, x) => s + x, 0);
  const kpi = list => '<div class="kpi">' + list.map(([t, v], i) => '<div style="background:' + RANG[i] + '">' + t + '<b>' + v + '</b></div>').join('') + '</div>';
  const top = (title, rows, rang) => {
    rows = rows.filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const max = rows.length ? rows[0][1] : 1;
    return '<div class="box"><strong>' + title + '</strong>' + (rows.map(([n, v]) => '<div class="bar"><span>' + esc(n) + '</span><span><i style="background:' + rang +
      ';width:' + v / max * 100 + '%"></i></span><b>' + num(v) + '</b></div>').join('') || '<div style="margin-top:8px">Bu oy ma’lumot yo‘q</div>') + '</div>';
  };
  const kunlik = (title, days, a, b) => {
    const max = Math.max(1, ...a, ...b);
    return '<div class="box"><strong>' + title + '</strong><div class="ustun">' + days.map((d, i) => '<span title="' + d + '"><i style="background:#2e9e5b;height:' + a[i] / max * 100 +
      '%"></i><i style="background:#d9622b;height:' + b[i] / max * 100 + '%"></i></span>').join('') + '</div><small>' + (days[0] || '') + ' – ' + (days[days.length - 1] || '') + ' · yashil: kirim, to‘q sariq: chiqim</small></div>';
  };
  const panel = {
    d_xom() {
      const r = data.report || [], col = (x, c, k) => x.v[c][k];
      const price = n => { const s = data.stock.find(x => x.n === n); return s ? {p: card(s).price || 0, k: s.u === 'kg' ? 1 : 0} : {p: 0, k: 0}; };
      const pul = r.map(x => { const q = price(x.n); return [x.n, col(x, 4, q.k) * q.p]; });
      return kpi([['Kelgan, dona', num(jam(r.map(x => col(x, 2, 0))))], ['Ishlatildi, dona', num(jam(r.map(x => col(x, 4, 0))))],
        ['Kelgan, kg', num(jam(r.map(x => col(x, 2, 1))))], ['Ishlatildi, kg', num(jam(r.map(x => col(x, 4, 1))))]]) +
        (data.admin ? '<div class="box">Bu oy xarajati<b style="display:block;font-size:28px">' + num(jam(pul.map(x => x[1]))) + ' so‘m</b><small>Faqat narxi kiritilgan mahsulotlar hisoblangan</small></div>' + top('Eng ko‘p xarajat, so‘m', pul, '#d9622b') : '') +
        top('Ishlatildi, dona', r.map(x => [x.n, col(x, 4, 0)]), '#2b4fb0') + top('Ishlatildi, kg', r.map(x => [x.n, col(x, 4, 1)]), '#8a3ffc');
    },
    d_tayyor() {
      const t = data.tayyor || {}, d = t.daily || [], p = Object.entries(t.productMonth || {});
      return kpi([['Bu oy tikildi', num(jam(p.map(x => x[1].made)))], ['Bu oy sotildi', num(jam(p.map(x => x[1].sold)))],
        ['Qoldiq, dona', num(jam((t.stock || []).map(x => x.q)))], ['Bugun tikildi', num(t.todayMade || 0)]]) +
        kunlik('Oxirgi 14 kun', d.map(x => x.d), d.map(x => x.made), d.map(x => x.sold)) +
        top('Eng ko‘p sotilgan', p.map(([n, v]) => [n, v.sold]), '#d9622b') + top('Eng ko‘p tikilgan', p.map(([n, v]) => [n, v.made]), '#2e9e5b') +
        top('Tikuvchilar', Object.entries(t.workerMonth || {}), '#8a3ffc');
    },
    d_mato() {
      const m = data.mato || {}, r = (m.report || []).filter(x => x.u === 'metr'), rl = (m.report || []).filter(x => x.u === 'rulon'), d = m.daily || [];
      return kpi([['Bu oy kelgan, metr', num(jam(r.map(x => x.kirim)))], ['Bu oy ishlatildi, metr', num(jam(r.map(x => x.chiqim)))],
        ['Qoldiq, metr', num(jam(r.map(x => x.end)))], ['Qoldiq, rulon', num(jam(rl.map(x => x.end)))]]) +
        kunlik('Oxirgi 14 kun, metr', d.map(x => x.d), d.map(x => x.inn.metr || 0), d.map(x => x.out.metr || 0)) +
        top('Eng ko‘p ishlatilgan, metr', r.map(x => [x.n, x.chiqim]), '#d9622b') + top('Qoldiq, metr', r.map(x => [x.n, x.end]), '#8a3ffc');
    }
  };
  const oldin = draw;
  draw = function () {
    if (!data || !panel[page]) return oldin();
    if (tg.BackButton) tg.BackButton.show();
    renderNav();
    $('out').innerHTML = '<h2>Dashboard · ' + esc(data.month) + '</h2>' + panel[page]();
  };
})();

// ===== Kirish animatsiyasi: g‘altaklar javonga tushadi, igna chok tikadi =====
(() => {
  const bg = $('bg3d'); if (!bg) return;
  const cv = document.createElement('canvas'); cv.id = 'anim'; bg.replaceWith(cv);
  const c = cv.getContext('2d'), COL = ['#f28c28', '#e26d6d', '#c4643f', '#8e2342', '#6b3b35', '#c6f432', '#8a3ffc'];
  const tinch = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
  const tush = x => { x = Math.min(1, Math.max(0, x)); const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
  function chiz(now) {
    if (!cv.isConnected) return;
    const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight, t = tinch ? 9 : (now - t0) / 1000;
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141b4d'); g.addColorStop(1, '#3a1661'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const cols = 6, s = w / cols, y0 = h * .38;
    for (let r = 0; r < 4; r++) {
      const y = y0 + (r + 1) * Math.min(s, h * .1);
      c.fillStyle = '#d9b98a'; c.fillRect(0, y, w, 4);
      for (let i = 0; i < cols; i++) {
        const k = tush((t - (3 - r) * .35 - i * .09) / 1.1); if (!k) continue;
        const x = s * i + s / 2 + Math.sin(t * 2 + i + r) * 1.5, bw = Math.min(s * .5, 40), bh = bw * 1.1, yy = -bh + (y + bh) * k;
        c.fillStyle = COL[(r + i) % COL.length];
        c.beginPath(); c.moveTo(x - bw / 2, yy); c.lineTo(x - bw / 3, yy - bh); c.lineTo(x + bw / 3, yy - bh); c.lineTo(x + bw / 2, yy); c.fill();
        c.fillStyle = '#ffffff55'; for (let l = 6; l < bh; l += 7) c.fillRect(x - bw / 3, yy - l, bw * .66, 1);
      }
    }
    // chok va igna
    const p = (t % 4) / 3, end = Math.min(1, p) * w, ly = x => h * .34 + Math.sin(x / 40) * 10;
    c.strokeStyle = '#c6f432'; c.lineWidth = 3; c.setLineDash([12, 8]); c.beginPath();
    for (let x = 0; x <= end; x += 4) c[x ? 'lineTo' : 'moveTo'](x, ly(x));
    c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(end, ly(end)); c.lineTo(end + 26, ly(end) - 22 + Math.sin(t * 18) * 8); c.stroke();
    if (!tinch) requestAnimationFrame(chiz);
  }
  requestAnimationFrame(chiz);
})();
if (data) draw();

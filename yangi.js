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
    return rows.map(({x, i}) => '<button class="item' + (x.q < 0 ? ' low' : '') + '" data-tp="' + i + '"><span>Kod ' + esc(x.n) +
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

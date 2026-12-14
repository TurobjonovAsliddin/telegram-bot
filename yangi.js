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

// ===== Kompyuterda to'liq ekran =====
(() => {
  if (['tdesktop', 'macos', 'weba', 'webk'].includes(tg.platform) && tg.isVersionAtLeast && tg.isVersionAtLeast('8.0')) {
    try { tg.requestFullscreen(); } catch (e) {}
  }
  document.head.insertAdjacentHTML('beforeend', `<style>@media(min-width:900px){
  body{padding:56px 32px 100px}
  .menu{grid-template-columns:repeat(3,1fr)}.mcard{min-height:240px}.mcard .ph{width:100%;opacity:.4}
  .grid{grid-template-columns:repeat(8,1fr)}.kpi{grid-template-columns:repeat(4,1fr)}
  nav{left:50%;right:auto;width:680px;transform:translateX(-50%)}
  #modal>div{max-width:640px;margin:0 auto}#three{height:72vh}}</style>`);
})();

// ===== 3D: mato rulonlari va sumka karobkalari =====
(() => {
  let tur = 'mato', oldingi = '';
  const rang = s => {
    s = String(s).toLowerCase();
    const t = [[/тёмно син|d\.? ?blue|navy/, 0x1b2a6b], [/оч ку|light blue|sky/, 0x8cc8f5], [/кук|син|blue/, 0x2f6fd6], [/кора|қора|black/, 0x222222],
      [/яшил|green/, 0x2e9e4f], [/оранж|orange/, 0xf28c28], [/кизил|қизил|red/, 0xd12f2f], [/серий|grey|gray/, 0x9a9a9a], [/sariq|yellow|сарик/, 0xf2c51e],
      [/pink|пушти/, 0xe87aa4], [/ ок( |$)| оқ|white/, 0xf4f4f4]].find(x => x[0].test(s));
    return t ? t[1] : 0xe3d3b0;
  };
  const yozuv = (a, b) => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 80;
    const c = cv.getContext('2d'); c.fillStyle = '#111a33'; c.fillRect(0, 0, 256, 80);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 24px Arial'; c.fillText(a, 128, 32, 246);
    c.fillStyle = '#c6f432'; c.fillText(b, 128, 64, 246);
    return new THREE.Mesh(new THREE.PlaneGeometry(2.6, .8), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(cv)}));
  };
  const royxat = () => {
    if (tur === 'mato') {
      const map = new Map();
      ((data.mato || {}).stock || []).forEach(x => { const o = map.get(x.n) || {n: x.n, rulon: 0, metr: 0}; o[x.u] = x.q; map.set(x.n, o); });
      return [...map.values()].map(o => ({...o, rang: rang(o.n), soni: Math.min(6, Math.ceil(o.rulon / 5)), a: o.n, b: num(o.rulon) + ' rulon · ' + num(o.metr) + ' m'}));
    }
    const map = new Map();
    ((data.tayyor || {}).stock || []).forEach(x => { const o = map.get(x.n) || {n: x.n, s: x.s, jami: 0, sort: []}; o.jami += x.q; o.sort.push(x); map.set(x.n, o); });
    return [...map.values()].sort((p, q) => (q.jami > 0) - (p.jami > 0)).map(o => ({...o, rang: rang(o.s), soni: o.jami > 0 ? Math.min(4, Math.ceil(o.jami / 5000)) : 0, a: o.n, b: num(o.jami) + ' dona'}));
  };
  const malumot = x => {
    const sumka = tur !== 'mato';
    $('info').innerHTML = '<div class="item"><span>' + esc(x.n) + '<small>' + (sumka ? esc(x.s) + '<br>' + x.sort.map(r => esc(r.g) + ': ' + num(r.q)).join(' · ') : '') +
      '</small></span><b>' + esc(x.b) + '</b></div><div class="seg"><button class="lime" id="k1">' + (sumka ? 'Tikildi' : 'Kirim') + '</button><button class="lime" id="k2">' + (sumka ? 'Sotildi' : 'Chiqim') + '</button></div>';
    const och = type => {
      if (!sumka) return matoForm(type === 1 ? 'kirim' : 'chiqim', x.n);
      tayyorForm(type === 1 ? 'tikildi' : 'sotildi');
      const i = data.tayyor.cfg.findIndex(p => p.n === x.n);
      if (i >= 0 && $('f1')) { $('f1').value = String(i); $('f1').onchange(); }
    };
    $('k1').onclick = () => och(1); $('k2').onclick = () => och(2);
    $('info').scrollIntoView({block: 'nearest'});
  };
  function sahna(el) {
    const list = royxat(), W = el.clientWidth || 360, H = el.clientHeight || 400, COLS = W > 800 ? 6 : 3, DX = 3, DY = 3.2;
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x3b342d);
    const cam = new THREE.PerspectiveCamera(45, W / H, .1, 500), rd = new THREE.WebGLRenderer({antialias: true});
    rd.setSize(W, H); rd.setPixelRatio(Math.min(2, devicePixelRatio || 1)); el.appendChild(rd.domElement); rd.domElement.style.touchAction = 'none';
    sc.add(new THREE.HemisphereLight(0xfff1d6, 0x55483a, .95));
    const d = new THREE.DirectionalLight(0xffffff, .5); d.position.set(5, 8, 10); sc.add(d);
    const mat = col => new THREE.MeshLambertMaterial({color: col});
    const kv = document.createElement('canvas'); kv.width = kv.height = 128;
    const k2 = kv.getContext('2d'); k2.fillStyle = '#c4935c'; k2.fillRect(0, 0, 128, 128);
    for (let n = 0; n < 900; n++) { k2.fillStyle = n % 2 ? '#00000012' : '#ffffff14'; k2.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); }
    k2.strokeStyle = '#7a532c'; k2.lineWidth = 3; k2.strokeRect(1, 1, 126, 126);
    k2.fillStyle = '#e8d3a8cc'; k2.fillRect(52, 0, 24, 128); k2.fillStyle = '#f4f1ea'; k2.fillRect(8, 78, 38, 30);
    k2.fillStyle = '#333'; for (let n = 0; n < 12; n++) k2.fillRect(11 + n * 2.7, 84, n % 3 ? 1 : 2, 18);
    const karton = new THREE.MeshLambertMaterial({map: new THREE.CanvasTexture(kv)});
    const box = (w, h, z, col, x, y, pz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, z), mat(col)); m.position.set(x, y, pz); sc.add(m); return m; };
    const rulonG = new THREE.CylinderGeometry(.42, .42, 1.6, 20), gilzaG = new THREE.CylinderGeometry(.13, .13, 1.64, 12), bosiladi = [];
    list.forEach((it, i) => {
      const x = (i % COLS - (COLS - 1) / 2) * DX, y = -Math.floor(i / COLS) * DY;
      box(DX, .16, 2, 0xd9581e, x, y);
      if (it.soni) box(DX - .4, .1, 1.7, 0xa9773f, x, y + .11);
      box(.14, DY, .14, 0x3f6b5a, x - DX / 2, y + DY / 2, .9); box(.14, DY, .14, 0x3f6b5a, x + DX / 2, y + DY / 2, .9);
      const belgi = m => { m.userData.it = it; bosiladi.push(m); return m; };
      for (let k = 0; k < it.soni; k++) {
        if (tur === 'mato') {
          const p = k < 3 ? [(k - 1) * .88, .5] : k < 5 ? [(k - 3.5) * .88, 1.22] : [0, 1.94];
          const m = belgi(new THREE.Mesh(rulonG, mat(it.rang))); m.rotation.x = Math.PI / 2; m.position.set(x + p[0], y + p[1], 0); sc.add(m);
          const g = new THREE.Mesh(gilzaG, mat(0x8a6236)); g.rotation.x = Math.PI / 2; g.position.copy(m.position); sc.add(g);
        } else {
          const px = x + (k % 2 ? .62 : -.62), py = y + .57 + Math.floor(k / 2) * 1.02;
          belgi(box(1.18, .98, 1.3, 0xc4935c, px, py)).material = karton;
          box(1.2, .24, 1.32, it.rang, px, py);
        }
      }
      const l = belgi(yozuv(it.a, it.b)); l.position.set(x, y - .5, 1.05); sc.add(l);
    });
    let cx = 0, cy = -.4, z = COLS * DX / 2 / Math.tan(Math.PI / 8) / Math.max(.6, W / H) + 2;
    const chiz = () => { cam.position.set(cx, cy + 1.2, z); cam.lookAt(cx, cy, 0); rd.render(sc, cam); };
    const past = -Math.ceil(list.length / COLS - 1) * DY;
    const sur = (x, y) => { cx = Math.max(-9, Math.min(9, x)); cy = Math.max(past, Math.min(1, y)); chiz(); };
    let bos = null;
    rd.domElement.onpointerdown = e => { bos = {x: e.clientX, y: e.clientY, cx, cy, yurdi: false}; rd.domElement.setPointerCapture(e.pointerId); };
    rd.domElement.onpointermove = e => {
      if (!bos) return;
      const dx = e.clientX - bos.x, dy = e.clientY - bos.y, k = z / H;
      if (Math.abs(dx) + Math.abs(dy) > 8) bos.yurdi = true;
      if (bos.yurdi) sur(bos.cx - dx * k, bos.cy + dy * k);
    };
    rd.domElement.onpointerup = e => {
      if (bos && !bos.yurdi) {
        const r = rd.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
        ray.setFromCamera({x: (e.clientX - r.left) / r.width * 2 - 1, y: -(e.clientY - r.top) / r.height * 2 + 1}, cam);
        const hit = ray.intersectObjects(bosiladi)[0];
        if (hit) malumot(hit.object.userData.it);
      }
      bos = null;
    };
    rd.domElement.onwheel = e => { e.preventDefault(); z = Math.max(5, Math.min(40, z + e.deltaY * .01)); chiz(); };
    chiz();
    return rd;
  }
  let rd = null;
  const oldin = draw;
  draw = function () {
    if (rd) { rd.dispose(); rd.forceContextLoss(); rd = null; }
    const kirdi = page === '3d' && oldingi !== '3d';
    oldingi = page;
    if (kirdi) { if (sec === 'mato' || sec === 'tayyor') { view3 = 'ms'; tur = sec === 'mato' ? 'mato' : 'sumka'; } else if (view3 === 'ms') view3 = 'bino'; }
    if (!data || page !== '3d') return oldin();
    const tugma = '<button data-view3="ms" class="' + (view3 === 'ms' ? 'lime' : '') + '">Mato · Sumka</button>';
    if (view3 !== 'ms') { oldin(); document.querySelector('#out .seg').insertAdjacentHTML('beforeend', tugma); return; }
    renderNav();
    if (tg.BackButton) tg.BackButton.show();
    $('out').innerHTML = '<div class="seg"><button data-view3="bino">Bino</button><button data-view3="javon">Javonlar</button>' + tugma + '</div>' +
      '<div class="seg"><button id="tm" class="' + (tur === 'mato' ? 'lime' : '') + '">🧵 Mato rulonlari</button><button id="ts" class="' + (tur === 'sumka' ? 'lime' : '') + '">📦 Sumka karobkalari</button></div>' +
      '<div id="three"></div><div id="info"></div>';
    $('tm').onclick = () => { tur = 'mato'; draw(); };
    $('ts').onclick = () => { tur = 'sumka'; draw(); };
    rd = sahna($('three'));
  };
  if (data) draw();
})();

// ===== Kirish: haqiqiy ombor ichiga kirib borish =====
(() => {
  const bg = $('bg3d'); if (!bg) return;
  document.head.insertAdjacentHTML('beforeend', `<style>
  #foto{position:absolute;inset:0;overflow:hidden;background:#1c1712}
  #foto img{width:100%;height:100%;object-fit:cover;object-position:50% 45%;transform-origin:50% 36%;animation:yurish 16s ease-in-out infinite alternate}
  #foto i{position:absolute;inset:0;background:radial-gradient(circle at 50% 8%,#ffe7b055,transparent 45%);animation:chiroq 3.5s ease-in-out infinite}
  @keyframes yurish{0%{transform:scale(1)}100%{transform:scale(1.55) translateY(3%)}}
  @keyframes chiroq{50%{opacity:.35}}
  @media(prefers-reduced-motion:reduce){#foto *{animation:none!important}}</style>`);
  const f = document.createElement('div'); f.id = 'foto';
  f.innerHTML = '<img src="ombor.jpg?v=1" alt=""><i></i>';
  bg.replaceWith(f);
})();

// ===== Qora va tilla uslub + Digital Twin =====
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
  :root:not(.day){--bg:#08080a;--card:#131316;--line:#3a2f18;--ink:#f4ecd8;--mute:#9c9278;--lime:#e8b64c;--accent:#e8b64c}
  :root:not(.day) .mcard,:root:not(.day) .hero,:root:not(.day) .ny{background:linear-gradient(135deg,#1d1a12,#0d0d0f)!important;color:#f4ecd8;border:1px solid #e8b64c66}
  :root:not(.day) .kpi div{background:linear-gradient(160deg,#211c10,#111113)!important;border:1px solid #e8b64c55;color:#e8b64c}
  :root:not(.day) .box,:root:not(.day) .item,:root:not(.day) .card{border:1px solid var(--line)}
  .tw{display:grid;gap:8px}.tw h4{margin:0 0 8px;color:#e8b64c;font-size:13px;text-transform:uppercase;border-bottom:1px solid #e8b64c55;padding-bottom:6px}
  .tw .p{background:#111114;color:#f4ecd8;border:1px solid #3a2f18;border-radius:14px;padding:12px}
  .tw .q{display:flex;justify-content:space-between;gap:8px;margin-top:5px;font-size:12px}.tw .q b{color:#e8b64c}
  .tw #three{order:-1;border:1px solid #e8b64c55}
  #tk{position:absolute;left:10px;right:10px;top:10px;max-width:320px;background:#0d0d0fe6;border:1px solid #e8b64c;border-radius:14px;padding:12px;color:#f4ecd8}
  #tk b{color:#e8b64c;font-size:20px;display:block;margin:4px 0}
  @media(min-width:900px){.tw{grid-template-columns:260px 1fr 260px}.tw #three{order:0;height:76vh}}</style>`);
  setDay(false);

  const zonalar = () => {
    const mato = new Map();
    ((data.mato || {}).stock || []).forEach(x => { const o = mato.get(x.n) || {n: x.n, rulon: 0, metr: 0}; o[x.u] = x.q; mato.set(x.n, o); });
    const sumka = new Map();
    ((data.tayyor || {}).stock || []).forEach(x => { const o = sumka.get(x.n) || {n: x.n, q: 0}; o.q += x.q; sumka.set(x.n, o); });
    return [
      {nom: 'XOM-ASHYO', tur: 'xom', list: data.stock.map(x => ({n: x.n, q: x.q, t: num(x.q) + ' ' + x.u, low: x.low}))},
      {nom: 'MATO', tur: 'mato', list: [...mato.values()].map(o => ({n: o.n, q: o.rulon, t: num(o.rulon) + ' rulon · ' + num(o.metr) + ' m'}))},
      {nom: 'TAYYOR SUMKA', tur: 'sumka', list: [...sumka.values()].sort((a, b) => b.q - a.q).slice(0, 30).map(o => ({n: o.n, q: o.q, t: num(o.q) + ' dona'}))}
    ];
  };

  function sahna(el, zz) {
    const W = el.clientWidth || 360, H = el.clientHeight || 420;
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x0a0a0c); sc.fog = new THREE.Fog(0x0a0a0c, 60, 120);
    const cam = new THREE.PerspectiveCamera(38, W / H, .1, 300), rd = new THREE.WebGLRenderer({antialias: true});
    rd.setSize(W, H); rd.setPixelRatio(Math.min(2, devicePixelRatio || 1)); el.appendChild(rd.domElement); rd.domElement.style.touchAction = 'none';
    sc.add(new THREE.HemisphereLight(0xfff0cc, 0x101018, .85));
    const quyosh = new THREE.DirectionalLight(0xffd58a, .7); quyosh.position.set(10, 20, 8); sc.add(quyosh);
    const M = (c, e = 0) => new THREE.MeshLambertMaterial({color: c, emissive: e});
    const quti = (w, h, d, mat, x, y, z, ota = sc) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); ota.add(m); return m; };
    const pol = M(0x111114), temir = M(0x3b3b42), tilla = M(0xe8b64c, 0x5a4010), karton = M(0x8d6a3f), qizil = M(0xb3362b, 0x40100a), gilza = M(0x6d4c28);
    quti(48, .2, 40, pol, 0, -.1, 0);
    const tor = new THREE.GridHelper(48, 24, 0x5a4618, 0x262016); tor.position.y = .02; sc.add(tor);
    const rulonG = new THREE.CylinderGeometry(.34, .34, 1.3, 14), bos = [];
    zz.forEach((z, zi) => {
      const x0 = (zi - 1) * 14;
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
      const c = cv.getContext('2d'); c.fillStyle = '#e8b64c'; c.font = 'bold 56px Arial'; c.textAlign = 'center'; c.fillText(z.nom, 256, 68, 500);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(cv)})); s.scale.set(9, 1.7, 1); s.position.set(x0, 5.6, -9); sc.add(s);
      [-6.4, 6.4].forEach(dx => quti(.12, .06, 22, tilla, x0 + dx, .06, 1));
      z.list.slice(0, 40).forEach((it, i) => {
        const x = x0 + (i % 5 - 2) * 2.2, qator = Math.floor(i / 10), y = Math.floor(i % 10 / 5) * 1.9, zz0 = -7 + qator * 4.6;
        quti(2.1, .12, 1.5, qizil, x, y + .3, zz0);
        [-1.05, 1.05].forEach(d => quti(.1, 1.9, .1, temir, x + d, y + 1.2, zz0 + .7));
        const g = new THREE.Group(); g.position.set(x, y + .36, zz0); sc.add(g);
        const bor = it.q > 0, mat = it.low ? qizil : karton;
        if (!bor) quti(1.6, .04, 1.1, temir, 0, 0, 0, g);
        else if (z.tur === 'mato') [[-.36, .34], [.36, .34], [0, .94]].forEach(p => {
          const r = new THREE.Mesh(rulonG, M([0xe9e4d6, 0x2b2b30, 0x2f5ea8, 0x2e8b57, 0xd9822b, 0xa83232][i % 6])); r.rotation.x = Math.PI / 2; r.position.set(p[0], p[1], 0); g.add(r);
          quti(.16, .16, 1.34, gilza, p[0], p[1], 0, g);
        });
        else [-.46, .46].forEach(d => { quti(.86, .9, 1.1, mat, d, .46, 0, g); quti(.18, .92, 1.12, tilla, d, .46, 0, g); });
        g.userData.it = it; g.userData.z = z; g.userData.joy = new THREE.Vector3(x, y + 1.05, zz0); bos.push(g);
      });
    });
    // forklift
    const fk = new THREE.Group(), sariq = M(0xe2841d, 0x3a1c00), qora = M(0x17171a);
    quti(1.3, .8, 1.9, sariq, 0, .75, 0, fk); quti(1.2, .1, 1, qora, 0, 2.2, -.2, fk);
    [-.55, .55].forEach(x => { quti(.08, 1.1, .08, qora, x, 1.65, -.65, fk); quti(.1, 2.2, .1, qora, x * .8, 1.3, 1.05, fk); quti(.14, .08, 1.1, temir, x * .7, .45, 1.6, fk); });
    quti(.9, .8, .8, karton, 0, .9, 1.65, fk); quti(.3, .15, .3, tilla, 0, 2.35, -.2, fk);
    [[-.7, -.6], [.7, -.6], [-.7, .65], [.7, .65]].forEach(p => { const g = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .25, 14), qora); g.rotation.z = Math.PI / 2; g.position.set(p[0], .35, p[1]); fk.add(g); });
    sc.add(fk);
    // tanlangan javon nuri
    const nur = new THREE.Group(), ng = new THREE.BoxGeometry(2.15, 1.6, 1.6);
    nur.add(new THREE.Mesh(ng, new THREE.MeshBasicMaterial({color: 0xffc34d, transparent: true, opacity: .25, depthWrite: false})));
    nur.add(new THREE.LineSegments(new THREE.EdgesGeometry(ng), new THREE.LineBasicMaterial({color: 0xffd97a})));
    nur.visible = false; sc.add(nur);

    let burchak = .35, uzoq = W > 700 ? 38 : 56, markaz = 0, bosildi = null;
    const tanla = g => {
      const {it, z, joy} = g.userData; nur.position.copy(joy); nur.visible = true;
      let k = $('tk'); if (!k) { k = document.createElement('div'); k.id = 'tk'; el.appendChild(k); }
      k.innerHTML = '<small>' + z.nom + '</small><div>' + esc(it.n) + '</div><b>' + esc(it.t) + '</b><button id="tx">Yopish</button>';
      $('tx').onclick = () => { k.remove(); nur.visible = false; };
    };
    const e0 = rd.domElement;
    e0.onpointerdown = e => { bosildi = {x: e.clientX, y: e.clientY, b: burchak, m: markaz, yurdi: false}; e0.setPointerCapture(e.pointerId); };
    e0.onpointermove = e => {
      if (!bosildi) return;
      const dx = e.clientX - bosildi.x, dy = e.clientY - bosildi.y;
      if (Math.abs(dx) + Math.abs(dy) > 8) bosildi.yurdi = true;
      if (bosildi.yurdi) { burchak = bosildi.b - dx * .006; markaz = Math.max(-10, Math.min(10, bosildi.m - dy * .06)); }
    };
    e0.onpointerup = e => {
      if (bosildi && !bosildi.yurdi) {
        const r = e0.getBoundingClientRect(), ray = new THREE.Raycaster();
        ray.setFromCamera({x: (e.clientX - r.left) / r.width * 2 - 1, y: -(e.clientY - r.top) / r.height * 2 + 1}, cam);
        let o = (ray.intersectObjects(bos, true)[0] || {}).object;
        while (o && !o.userData.it) o = o.parent;
        if (o) tanla(o);
      }
      bosildi = null;
    };
    e0.onwheel = e => { e.preventDefault(); uzoq = Math.max(14, Math.min(80, uzoq + e.deltaY * .03)); };
    (function aylan(t = 0) {
      if (!e0.isConnected) { rd.dispose(); rd.forceContextLoss(); return; }
      const p = t / 1000 * 3 % 36, oldga = p < 18;
      fk.position.set(7, 0, oldga ? -8 + p : 28 - p); fk.rotation.y = oldga ? 0 : Math.PI;
      if (nur.visible) nur.scale.setScalar(1 + Math.sin(t / 220) * .04);
      cam.position.set(Math.sin(burchak) * uzoq * .75, uzoq * .55, markaz + Math.cos(burchak) * uzoq * .75); cam.lookAt(0, 0, markaz);
      rd.render(sc, cam); requestAnimationFrame(aylan);
    })();
  }

  const panel = (nom, rows) => '<div class="p"><h4>' + nom + '</h4>' + (rows.map(([a, b]) => '<div class="q"><span>' + esc(a) + '</span><b>' + esc(b) + '</b></div>').join('') || '<div class="q">Ma’lumot yo‘q</div>') + '</div>';
  let oldingi = '';
  const oldin = draw;
  draw = function () {
    const kirdi = page === '3d' && oldingi !== '3d'; oldingi = page;
    if (kirdi && (sec === 'menu' || sec === 'xom')) view3 = 'twin';
    const tugma = '<button data-view3="twin" class="' + (view3 === 'twin' ? 'lime' : '') + '">Twin</button>';
    if (!data || page !== '3d' || view3 !== 'twin') {
      oldin();
      const seg = page === '3d' && document.querySelector('#out .seg');
      if (seg) seg.insertAdjacentHTML('afterbegin', tugma);
      return;
    }
    renderNav();
    if (tg.BackButton) tg.BackButton.show();
    const zz = zonalar(), t = data.tayyor || {}, mr = ((data.mato || {}).report || []).filter(x => x.u === 'metr');
    const jam = a => num(a.reduce((s, x) => s + x, 0)), pm = Object.values(t.productMonth || {}), kam = data.stock.filter(x => x.low);
    $('out').innerHTML = '<div class="seg">' + tugma + '<button data-view3="bino">Bino</button><button data-view3="javon">Javonlar</button><button data-view3="ms">Mato · Sumka</button></div>' +
      '<div class="tw"><div>' + panel('Ombor holati', zz.map(z => [z.nom, z.list.length + ' xil'])) + '<br>' + panel('Kam qolganlar · ' + kam.length, kam.slice(0, 6).map(x => [x.n, num(x.q) + ' ' + x.u])) + '</div>' +
      '<div id="three"></div><div>' + panel('Sumka · bu oy', [['Tikildi', jam(pm.map(x => x.made))], ['Sotildi', jam(pm.map(x => x.sold))], ['Qoldiq', jam(((t.stock) || []).map(x => x.q))]]) + '<br>' +
      panel('Mato · bu oy, metr', [['Kelgan', jam(mr.map(x => x.kirim))], ['Ishlatildi', jam(mr.map(x => x.chiqim))], ['Qoldiq', jam(mr.map(x => x.end))]]) + '</div></div>';
    sahna($('three'), zz);
  };
  if (data) draw();
})();

// HEAT ANSOR virtual ombor (three.js r128)
const Ombor3D = (() => {
  let yaw = 0.35, pitch = 0.22, dist = 17;
  const COLORS = [['natural','#e6d3a8'],['oq ','#f5f5f5'],['qora','#26262b'],['qizil','#e53935'],["to'q ko'k",'#1a2f80'],
    ['kul','#9aa0a6'],["ko'k",'#2979ff'],['yashil','#2eaf5d'],['sariq','#ffd426'],['sabzi','#ff7a1a']];

  function show(el, data, pick, intro) {
    if (!window.THREE) { el.textContent = '3D yuklanmadi. Internetni tekshirib, qayta oching.'; return; }
    const T = THREE, w = el.clientWidth, h = el.clientHeight;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(45, w / h, 0.1, 100);
    const ren = new T.WebGLRenderer({antialias: true, alpha: true});
    ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(w, h); el.appendChild(ren.domElement);
    scene.add(new T.HemisphereLight(0xffffff, 0x334466, 0.85));
    const sun = new T.DirectionalLight(0xffffff, 0.55); sun.position.set(5, 10, 8); scene.add(sun);
    const mat = (c, o) => new T.MeshLambertMaterial(Object.assign({color: c}, o));
    const add = (g, m, x, y, z, parent) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); (parent || scene).add(o); return o; };
    const box = (a, b, c) => new T.BoxGeometry(a, b, c);
    const cyl = (r, ht) => new T.CylinderGeometry(r, r, ht, 20);

    const items = {};
    data.stock.forEach(s => (items[s.n] = items[s.n] || []).push(s));
    const MC = [[/тёмно син/, '#1a2f80'], [/оч ку/, '#8cc8f5'], [/кук|син/, '#2979ff'], [/кора|қора/, '#26262b'], [/яшил/, '#2eaf5d'], [/оранж/, '#ff7a1a'], [/кизил|қизил/, '#e53935'], [/серий/, '#9aa0a6'], [/ ок( |$)/, '#f5f5f5']];

    // ---- Joylashuv: «Joylashuv» varag'idagi kod (A-stellaj-polka-o'rin) bo'yicha. Polka = qavat ----
    // Har qavat alohida qatorlar guruhi: 1-qavat pastda, 3-qavat (mato rulonlar) tepada. Bir qavatda 4 tadan joylashadi.
    const names = Object.keys(items), locs = {};
    (data.loc || []).forEach(l => { locs[l.n] = l; });
    const cols = 4, pos = {}, used = {}, groups = {1: [], 2: [], 3: []};
    const matoN = {};
    data.stock.forEach(x => { if (x.m) matoN[x.n] = 1; });   // alohida mato fayli mahsulotlari 3-qavatda turadi
    names.forEach(n => {
      const l = locs[n], s = matoN[n] ? 3 : (l ? l.r : (/mato|rulon/i.test(n) ? 3 : (/bog/i.test(n) ? 2 : 1)));
      groups[s].push(n);
    });
    let rows = 0;
    [1, 2, 3].forEach(s => {
      const list = groups[s].sort((a, b) => {
        const x = locs[a], y = locs[b];
        return ((x ? x.c * 100 + x.p : 9999) - (y ? y.c * 100 + y.p : 9999)) || a.localeCompare(b);
      });
      list.forEach((n, i) => { pos[n] = [i % cols, rows + Math.floor(i / cols)]; used[(i % cols + 1) + '-' + (rows + Math.floor(i / cols) + 1)] = 1; });
      rows += Math.max(1, Math.ceil(list.length / cols));
    });
    const W = 3, H = 2.2, left = -cols * W / 2, top = rows * H;

    add(box(cols * W + 6, 0.2, 9), mat('#59606e'), 0, -0.2, 1);
    add(box(cols * W + 6, top + 2, 0.2), mat('#2a3355'), 0, top / 2 + 0.7, -1.4);
    for (let c = 0; c <= cols; c++) add(box(0.14, top + 0.4, 1.6), mat('#ff8a1f'), left + c * W, top / 2, 0);
    for (let r = 0; r < rows; r++) add(box(cols * W, 0.12, 1.6), mat('#3d7bd9'), 0, r * H, 0);

    const hits = [], alarms = [], cells = {};
    names.forEach((name, i) => {
      const list = items[name], g = new T.Group(), low = list.some(s => s.low || s.q <= 0);
      const [pc, pr] = pos[name], code = locs[name] ? locs[name].code : '';
      g.position.set(left + pc * W + W / 2, pr * H + 0.06, 0);
      cells[name] = g;
      scene.add(g);
      const rep = data.report.find(x => x.n === name);
      const ratio = Math.max(0, ...list.map(s => {
        const k = s.u.toLowerCase() === 'kg' ? 1 : 0, total = rep ? rep.v[0][k] + rep.v[2][k] : 0;
        return total ? s.q / total : (s.q > 0 ? 1 : 0);
      }));
      const count = Math.min(6, Math.ceil(ratio * 6)), key = name.toLowerCase();
      const color = (COLORS.find(c => key.startsWith(c[0])) || [0, '#b98a55'])[1];
      for (let n = 0; n < (matoN[name] ? Math.min(6, Math.max(1, Math.ceil(list.reduce((s, x) => s + (x.u === 'rulon' ? x.q : 0), 0) / 8))) : count); n++) {
        const x = (n % 3 - 1) * 0.8, z = n < 3 ? 0.35 : -0.4;
        if (/ ip$/.test(key)) {
          add(cyl(0.25, 0.75), mat(color), x, 0.43, z, g);
          [0.04, 0.83].forEach(y => add(cyl(0.34, 0.08), mat('#c9a26b'), x, y, z, g));
        } else if (/skovch|bog/.test(key)) {
          add(new T.TorusGeometry(0.24, 0.11, 10, 24), mat(/skovch/.test(key) ? '#c98d3c' : '#444b59'), x, 0.36, z, g);
        } else if (matoN[name] || /mato|rulon/.test(key)) {
          const rc = (MC.find(c => c[0].test(key)) || [0, color])[1];
          add(cyl(0.3, 0.7), mat(rc), x, 0.32, z, g).rotation.x = Math.PI / 2;
          add(cyl(0.12, 0.74), mat('#8a6236'), x, 0.32, z, g).rotation.x = Math.PI / 2;
        } else if (/salafan/.test(key)) {
          add(cyl(0.3, 0.9), mat('#bfe8ff', {transparent: true, opacity: 0.6}), x, 0.45, z, g);
        } else {
          add(box(0.7, 0.6, 0.65), mat('#b98a55'), x, 0.3, z, g);
          add(box(0.12, 0.61, 0.66), mat('#e8d3a6'), x, 0.3, z, g);
        }
      }
      const c = document.createElement('canvas'); c.width = 512; c.height = 128;
      const d = c.getContext('2d');
      d.fillStyle = low ? '#c62843' : '#10162b'; d.fillRect(0, 0, 512, 128);
      d.fillStyle = '#fff'; d.textAlign = 'center';
      d.font = 'bold 46px Arial'; d.fillText(name, 256, 52, 490);
      d.font = '38px Arial';
      d.fillText(list.map(s => s.q.toLocaleString('ru-RU', {maximumFractionDigits: 1}) + ' ' + s.u).join(' | '), 256, 104, 490);
      const label = add(new T.PlaneGeometry(2.5, 0.62), new T.MeshBasicMaterial({map: new T.CanvasTexture(c)}), 0, -0.1, 0.85, g);
      if (low) alarms.push(label);
      const zone = add(box(W - 0.2, H - 0.2, 1.7), new T.MeshBasicMaterial({visible: false}), 0, H / 2 - 0.3, 0, g);
      zone.userData.name = name; zone.userData.code = code;
      hits.push(zone, label); label.userData.name = name; label.userData.code = code;
    });

    // bo'sh javonlar
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      if (!used[(c + 1) + '-' + (r + 1)]) add(box(W - 0.4, 0.04, 1.2), mat('#2b3350'), left + c * W + W / 2, r * H + 0.08, 0);

    // qidirilgan joyni yondirish
    const glow = add(box(W - 0.15, H - 0.15, 1.75), new T.MeshBasicMaterial({color: 0xffd426, transparent: true, opacity: 0.32}), 0, 0, 0);
    glow.visible = false; let glowUntil = 0;
    function focus(name) {
      const g = cells[name]; if (!g) return false;
      glow.position.set(g.position.x, g.position.y + H / 2 - 0.3, 0);
      glowUntil = performance.now() + 6000;
      yaw = Math.max(-1.1, Math.min(1.1, g.position.x * 0.06));
      return true;
    }

    const cv = ren.domElement, ray = new T.Raycaster();
    let last = null, moved = 0;
    cv.style.touchAction = 'none';
    cv.onpointerdown = e => { last = [e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => {
      if (!last) return;
      const dx = e.clientX - last[0], dy = e.clientY - last[1];
      moved += Math.abs(dx) + Math.abs(dy); last = [e.clientX, e.clientY];
      yaw = Math.max(-1.1, Math.min(1.1, yaw - dx * 0.006));
      pitch = Math.max(-0.05, Math.min(0.9, pitch + dy * 0.004));
    };
    cv.onpointerup = e => {
      last = null; if (moved > 8) return;
      const r = cv.getBoundingClientRect();
      ray.setFromCamera({x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2}, cam);
      const hit = ray.intersectObjects(hits)[0];
      if (hit) pick(hit.object.userData.name, items[hit.object.userData.name], hit.object.userData.code);
    };
    const zoom = k => { dist = Math.max(6, Math.min(34, dist * k)); };
    cv.onwheel = e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); };
    if (intro) cv.style.pointerEvents = 'none';
    if (!intro) [['+', 0.85], ['−', 1.18]].forEach(([t, k], i) => {
      const b = document.createElement('button');
      b.textContent = t; b.style.cssText = 'position:absolute;right:8px;width:44px;top:' + (8 + i * 52) + 'px';
      b.onclick = () => zoom(k); el.appendChild(b);
    });

    (function frame(t) {
      if (!el.isConnected) { ren.dispose(); ren.forceContextLoss(); return; }
      const mid = top / 2;
      fit(el, ren, cam);
      // kirish oynasida kamera sekin aylanadi
      const a = intro ? Math.sin((t || 0) / 3500) * 0.55 : yaw, p = intro ? 0.2 : pitch;
      const far = intro ? Math.max(17, 13 / cam.aspect) : dist;
      cam.position.set(Math.sin(a) * Math.cos(p) * far, mid + Math.sin(p) * far, Math.cos(a) * Math.cos(p) * far);
      cam.lookAt(0, mid - 0.3, 0);
      alarms.forEach(a => { a.visible = Math.sin((t || 0) / 250) > -0.5; });
      glow.visible = (t || 0) < glowUntil && Math.sin((t || 0) / 160) > -0.2;
      ren.render(scene, cam);
      requestAnimationFrame(frame);
    })();

    return {focus};
  }
  // oyna kattalashsa, rasm ham kattalashadi
  function fit(el, ren, cam) {
    const w = el.clientWidth, h = el.clientHeight, s = ren.getSize(new THREE.Vector2());
    if (!w || !h || (s.x === w && s.y === h)) return;
    ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  // Kirish oynasi: katta ombor yo'lagi bo'ylab sekin harakat
  function intro(el) {
    if (!window.THREE) return;
    const T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(65, 1, 0.1, 90);
    scene.background = new T.Color('#0d1330'); scene.fog = new T.Fog('#0d1330', 10, 48);
    const ren = new T.WebGLRenderer({antialias: true});
    ren.setPixelRatio(Math.min(devicePixelRatio, 2)); el.appendChild(ren.domElement);
    scene.add(new T.HemisphereLight(0xdfe8ff, 0x303040, 0.95));
    const sun = new T.DirectionalLight(0xffe2b0, 0.5); sun.position.set(3, 8, 5); scene.add(sun);
    const cube = new T.BoxGeometry(1, 1, 1), roll = new T.CylinderGeometry(0.32, 0.32, 1.5, 16), mats = {};
    const mat = c => mats[c] || (mats[c] = new T.MeshLambertMaterial({color: c}));
    const add = (g, c, x, y, z, sx, sy, sz) => {
      const o = new T.Mesh(g, mat(c)); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); scene.add(o); return o;
    };
    add(cube, '#4a5063', 0, -0.1, -28, 16, 0.2, 70);
    [-1.5, 1.5].forEach(x => add(cube, '#ffd426', x, 0.02, -28, 0.1, 0.02, 70));
    const boxes = ['#b98a55', '#c99a62', '#a5784a'], fabrics = ['#e53935', '#2979ff', '#2eaf5d', '#ffd426', '#e6d3a8'];
    for (let i = 0; i < 15; i++) {
      const z = 4 - i * 4;
      [-1, 1].forEach(side => {
        add(cube, '#ff8a1f', side * 2.3, 2.8, z, 0.14, 5.6, 0.14);
        add(cube, '#ff8a1f', side * 3.7, 2.8, z, 0.14, 5.6, 0.14);
        [0.15, 1.9, 3.65].forEach((y, level) => {
          add(cube, '#3d7bd9', side * 3, y, z - 2, 1.6, 0.14, 4);
          [-1, -3].forEach((dz, j) => {
            const n = i % 5 + level + j + (side > 0 ? 2 : 0);   // naqsh takrorlanadi
            if (n % 4 === 0) {
              [0, 0.64].forEach((up, k) => add(roll, fabrics[(n / 4 + k) % 5], side * 3, y + 0.4 + up, z + dz).rotation.x = Math.PI / 2);
            } else {
              const h = 0.8 + (n % 3) * 0.25;
              add(cube, boxes[n % 3], side * 3, y + h / 2 + 0.07, z + dz, 1.3, h, 1.6);
              add(cube, '#f1e4c3', side * 2.34, y + h / 2 + 0.07, z + dz, 0.02, 0.22, 0.5);
            }
          });
        });
      });
      add(new T.BoxGeometry(1.6, 0.08, 0.3), '#222a45', 0, 6.1, z);
      const lamp = new T.Mesh(cube, new T.MeshBasicMaterial({color: '#fff3c4', fog: false}));
      lamp.position.set(0, 6.02, z); lamp.scale.set(1.3, 0.06, 0.18); scene.add(lamp);
    }
    (function frame(t) {
      if (!el.isConnected) { ren.dispose(); ren.forceContextLoss(); return; }
      fit(el, ren, cam);
      const z = 3 - ((t || 0) / 1800 % 20);   // 20 birlikdan keyin naqsh bir xil, uzilish sezilmaydi
      cam.position.set(Math.sin((t || 0) / 4000) * 0.4, 2.4, z);
      cam.lookAt(0, 2.3, z - 10);
      ren.render(scene, cam);
      requestAnimationFrame(frame);
    })();
  }
  return {show, intro};
})();

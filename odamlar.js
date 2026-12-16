// HEAT ANSOR: 3D binodagi odamlar (three.js r128). Ismlar va lavozimlar «Odamlar» varag'idan keladi (data.people).
const Odamlar = (() => {
  const ROL = {ishchi: 'ombor', tikuvchi: 'tikuv', rahbar: 'rahbar', taminotchi: 'taminotchi'};
  const RAHBAR_JOY = {x: -2, z: 12.5};   // rahbar stoli o'rni: kerak bo'lsa shu sonlarni o'zgartiring

  function add(T, scene, data) {
    const hits = [], walkers = [], mats = {};
    const mat = c => mats[c] || (mats[c] = new T.MeshLambertMaterial({color: c}));
    const part = (g, c, x, y, z, parent) => { const m = new T.Mesh(g, mat(c)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
    const box = (a, b, c) => new T.BoxGeometry(a, b, c);
    const today = (data.tayyor && data.tayyor.today) || {};

    function yorliq(text, bg) {
      const c = document.createElement('canvas'); c.width = 320; c.height = 80;
      const d = c.getContext('2d');
      d.fillStyle = bg; d.fillRect(0, 0, 320, 80);
      d.fillStyle = '#fff'; d.font = 'bold 40px Arial'; d.textAlign = 'center'; d.fillText(text, 160, 56, 300);
      const s = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(c), depthTest: false}));
      s.scale.set(1.7, 0.43, 1); s.renderOrder = 5; return s;
    }

    // sit=true bo'lsa o'tirgan odam (oyoqlari oldinga cho'zilgan)
    function odam(p, kiyim, bosh, shim, sit, label, lbg) {
      const g = new T.Group(), body = new T.Group();
      g.add(body);
      const legs = [-0.12, 0.12].map(x => {
        const l = new T.Group(); l.position.set(x, sit ? 0.5 : 0.8, 0); body.add(l);
        if (sit) { part(box(0.2, 0.18, 0.55), shim, 0, 0, 0.27, l); part(box(0.2, 0.5, 0.2), shim, 0, -0.25, 0.5, l); }
        else part(box(0.2, 0.8, 0.22), shim, 0, -0.4, 0, l);
        return l;
      });
      const yBel = sit ? 0.5 : 0.8;
      part(box(0.55, 0.7, 0.3), kiyim, 0, yBel + 0.35, 0, body);
      [-0.38, 0.38].forEach(x => part(box(0.16, 0.6, 0.18), kiyim, x, yBel + 0.4, sit ? 0.12 : 0, body));
      part(new T.SphereGeometry(0.22, 14, 12), '#e0b48a', 0, yBel + 0.93, 0, body);
      if (bosh) { part(new T.SphereGeometry(0.24, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), bosh, 0, yBel + 0.97, 0, body); }
      const s = yorliq(label, lbg); s.position.set(0, yBel + 1.6, 0); g.add(s);
      const zone = new T.Mesh(box(0.9, 2.1, 0.9), new T.MeshBasicMaterial({visible: false}));
      zone.position.set(0, 1, 0); zone.userData.person = p; g.add(zone); hits.push(zone);
      scene.add(g);
      return {g, legs, body};
    }

    // rahbar kabineti: gilam, charm kreslo, yog'och stol, monitor, choy
    function kabinet(g) {
      const b = (a, h, d, c, x, y, z) => part(box(a, h, d), c, x, y, z, g);
      const sil = (r, h, c, x, y, z) => part(new T.CylinderGeometry(r, r, h, 14), c, x, y, z, g);
      // gilam va oltin hoshiya
      b(2.5, 0.02, 2.4, '#b8860b', 0, 0.012, 0.35);
      b(2.3, 0.02, 2.2, '#7f1d1d', 0, 0.022, 0.35);
      // kreslo
      const charm = '#5b2c13', metall = '#9ca3af';
      b(0.66, 0.1, 0.56, charm, 0, 0.36, 0.02);
      b(0.66, 0.9, 0.12, charm, 0, 0.86, -0.27);
      b(0.46, 0.2, 0.14, '#713a1b', 0, 1.18, -0.26);
      [-0.53, 0.53].forEach(x => { b(0.1, 0.07, 0.48, charm, x, 0.68, -0.02); b(0.06, 0.32, 0.06, metall, x * 0.92, 0.49, -0.02); });
      sil(0.05, 0.28, metall, 0, 0.18, 0);
      b(0.66, 0.05, 0.09, metall, 0, 0.06, 0); b(0.09, 0.05, 0.66, metall, 0, 0.06, 0);
      // stol
      const yogoch = '#8b5a2b', toq = '#5c3a1a';
      b(1.9, 0.08, 0.82, yogoch, 0, 0.76, 0.78);
      [-0.87, 0.87].forEach(x => b(0.08, 0.72, 0.74, toq, x, 0.36, 0.78));
      b(1.66, 0.5, 0.05, toq, 0, 0.46, 1.12);
      b(1.66, 0.04, 0.02, '#d4a017', 0, 0.58, 1.155);
      // monitor (yonda, yuzini to'smaydi)
      b(0.26, 0.02, 0.18, '#111827', 0.56, 0.81, 0.88);
      b(0.05, 0.16, 0.04, '#111827', 0.56, 0.89, 0.9);
      b(0.56, 0.34, 0.04, '#111827', 0.56, 1.1, 0.88);
      b(0.5, 0.28, 0.01, '#38bdf8', 0.56, 1.1, 0.855);
      // klaviatura, hujjatlar, choynak va piyola
      b(0.48, 0.025, 0.17, '#e5e7eb', 0, 0.815, 0.55);
      b(0.3, 0.035, 0.22, '#f8fafc', -0.58, 0.82, 0.62);
      part(new T.SphereGeometry(0.09, 12, 10), '#1d4ed8', -0.55, 0.88, 0.92, g);
      b(0.1, 0.025, 0.025, '#1d4ed8', -0.43, 0.89, 0.92);
      sil(0.045, 0.07, '#f8fafc', -0.31, 0.835, 0.86);
    }

    // bir xil ism ikki qatorda yozilgan bo'lsa ham rahbar bitta chiziladi
    const kalit = x => String(x.n).trim().toLowerCase();
    const hamma = (data.people || []).filter(x => x.n && ROL[x.role]);
    const rahNom = new Set(), rah = [];
    hamma.filter(x => x.role === 'rahbar').forEach(x => {
      if (!rahNom.has(kalit(x))) { rahNom.add(kalit(x)); rah.push(x); }
    });
    const people = hamma.filter(x => !rahNom.has(kalit(x)));
    const bo = people.filter(x => x.role === 'ishchi'), tik = people.filter(x => x.role === 'tikuvchi');
    const tam = people.filter(x => x.role === 'taminotchi');

    // ombor ishchilari: sariq kaska, to'q sariq jilet, yo'laklarda yuradi
    const yo = [-19.25, -13.75];
    bo.forEach((x, i) => {
      const a = odam({name: x.n, who: x.n, role: 'ombor'}, '#f97316', '#ffd21f', '#1f2937', false, x.n, '#c2410c');
      const px = yo[i % 2] + (Math.floor(i / 2) % 2 ? 0.6 : -0.6), z0 = -11 + (i * 5) % 18;
      a.g.position.set(px, 0, z0);
      walkers.push({a, x: px, z0, dir: i % 2 ? 1 : -1, speed: 0.9 + (i % 3) * 0.25, z: z0, o: i});
    });
    // tikuvchilar: stollarda o'tiradi, yonida bugungi soni
    const stol = [];
    [-3, 1.5, 6].forEach(x => [-11, -6.5, -2, 2.5, 7].forEach(z => stol.push([x, z])));
    tik.slice(0, stol.length).forEach((x, i) => {
      const n = today[x.n] || 0;
      const a = odam({name: x.n, who: x.n, role: 'tikuv'}, '#a855f7', null, '#374151', true, x.n + (n ? ' · ' + n : ''), '#6d28d9');
      a.g.position.set(stol[i][0], 0, stol[i][1] + 0.95); a.g.rotation.y = Math.PI;
      walkers.push({a, sit: true, o: i});
    });
    // rahbar: stolida o'tirib ishchilarni kuzatadi
    rah.forEach((x, i) => {
      const a = odam({name: x.n, who: x.n, role: 'rahbar'}, '#111827', null, '#0b0f1a', true, x.n, '#111827');
      part(box(0.14, 0.34, 0.02), '#f8fafc', 0, 1.02, 0.156, a.body);   // oq ko'ylak
      part(box(0.05, 0.3, 0.02), '#b91c1c', 0, 1.0, 0.17, a.body);      // galstuk
      kabinet(a.g);
      a.g.position.set(RAHBAR_JOY.x + i * 2.8, 0, RAHBAR_JOY.z); a.g.rotation.y = Math.PI;
      walkers.push({a, boss: true, o: i});
    });
    // ta'minotchi (yuk mashinasi yonida)
    tam.forEach((x, i) => {
      const a = odam({name: x.n, who: x.n, role: 'taminotchi'}, '#0ea5e9', '#ffffff', '#1f2937', false, x.n, '#0369a1');
      a.g.position.set(12 + i * 1.3, 0, -14.2);
      walkers.push({a, stand: true, o: i});
    });

    function update(t, dt) {
      walkers.forEach(w => {
        if (w.boss) { w.a.body.rotation.y = Math.sin(t * 0.5 + w.o) * 0.18; return; }   // u yoq-bu yoqqa qarab kuzatadi
        const sw = w.sit ? Math.sin(t * 6 + w.o) * 0.05 : w.stand ? 0 : Math.sin(t * 5 * w.speed) * 0.5;
        if (w.sit) w.a.body.position.y = Math.abs(Math.sin(t * 6 + w.o)) * 0.015;   // tikayotgandek ozgina tebranadi
        else w.a.legs.forEach((l, k) => { l.rotation.x = k ? sw : -sw; });
        if (w.sit || w.stand) return;
        w.z += w.dir * w.speed * dt;
        if (w.z > 8) { w.z = 8; w.dir = -1; } else if (w.z < -12) { w.z = -12; w.dir = 1; }
        w.a.g.position.z = w.z;
        w.a.g.rotation.y = w.dir > 0 ? 0 : Math.PI;
      });
    }
    return {hits, update};
  }
  return {add};
})();

// HEAT ANSOR: 3D binodagi odamlar (three.js r128). Ismlar va lavozimlar «Odamlar» varag'idan keladi (data.people).
const Odamlar = (() => {
  const ROL = {ishchi: 'ombor', tikuvchi: 'tikuv', rahbar: 'rahbar', taminotchi: 'taminotchi'};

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

    const people = (data.people || []).filter(x => x.n && ROL[x.role]);
    const bo = people.filter(x => x.role === 'ishchi'), tik = people.filter(x => x.role === 'tikuvchi');
    const rah = people.filter(x => x.role === 'rahbar'), tam = people.filter(x => x.role === 'taminotchi');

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
    // rahbar (qora kostyum) va ta'minotchi (yuk mashinasi yonida)
    rah.forEach((x, i) => {
      const a = odam({name: x.n, who: x.n, role: 'rahbar'}, '#111827', null, '#0b0f1a', false, x.n, '#111827');
      a.g.position.set(-2 + i * 1.2, 0, 12.5); a.g.rotation.y = Math.PI;
      walkers.push({a, stand: true, o: i});
    });
    tam.forEach((x, i) => {
      const a = odam({name: x.n, who: x.n, role: 'taminotchi'}, '#0ea5e9', '#ffffff', '#1f2937', false, x.n, '#0369a1');
      a.g.position.set(12 + i * 1.3, 0, -14.2);
      walkers.push({a, stand: true, o: i});
    });

    function update(t, dt) {
      walkers.forEach(w => {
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

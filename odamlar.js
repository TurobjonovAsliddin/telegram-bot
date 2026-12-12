// HEAT ANSOR 3D omboridagi odamlar (three.js r128)
// Hamma odamlar (ishchi, tikuvchi, rahbar) ismlari Google Sheets'dagi «Odamlar» varag'idan olinadi (Ism | Lavozim).

const Odamlar = (() => {
  function add(T, scene, data) {
    const people = [], hits = [], mats = {};
    const M = c => mats[c] || (mats[c] = new T.MeshStandardMaterial({color: c, roughness: 0.8}));
    const bx = (a, b, c) => new T.BoxGeometry(a, b, c);
    const G = {
      leg: bx(0.17, 0.8, 0.2), body: bx(0.5, 0.68, 0.28), arm: bx(0.13, 0.56, 0.13), hand: bx(0.12, 0.12, 0.12),
      thigh: bx(0.17, 0.17, 0.4), shin: bx(0.17, 0.55, 0.17), tie: bx(0.08, 0.42, 0.02), hit: bx(0.9, 2.1, 0.9),
      head: new T.SphereGeometry(0.17, 14, 10),
      helmet: new T.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)
    };
    const SKIN = '#f1c27d';

    const label = (text, bg) => {
      const c = document.createElement('canvas'); c.width = 320; c.height = 80;
      const d = c.getContext('2d');
      d.fillStyle = bg; d.beginPath();
      if (d.roundRect) d.roundRect(4, 4, 312, 72, 18); else d.rect(4, 4, 312, 72);
      d.fill();
      d.fillStyle = '#fff'; d.font = 'bold 38px Arial'; d.textAlign = 'center'; d.textBaseline = 'middle';
      d.fillText(text, 160, 42, 290);
      const s = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(c), transparent: true}));
      s.scale.set(2.4, 0.6, 1);
      return s;
    };

    function make(o) {
      const g = new T.Group(), p = {};
      const mesh = (geo, col, x, y, z, parent) => {
        const m = new T.Mesh(geo, M(col)); m.position.set(x, y, z); m.castShadow = true; (parent || g).add(m); return m;
      };
      if (o.seated) {
        [-0.12, 0.12].forEach(x => { mesh(G.thigh, o.pants, x, 0.64, 0.2); mesh(G.shin, o.pants, x, 0.3, 0.4); });
      } else {
        p.legs = [-0.12, 0.12].map(x => {
          const pv = new T.Group(); pv.position.set(x, 0.8, 0); g.add(pv); mesh(G.leg, o.pants, 0, -0.4, 0, pv); return pv;
        });
      }
      const by = o.seated ? 1.0 : 1.15;
      mesh(G.body, o.shirt, 0, by, 0);
      if (o.tie) mesh(G.tie, '#dc2626', 0, by + 0.04, 0.15);
      p.arms = [-0.32, 0.32].map(x => {
        const pv = new T.Group(); pv.position.set(x, by + 0.3, 0); g.add(pv);
        mesh(G.arm, o.shirt, 0, -0.26, 0, pv); mesh(G.hand, SKIN, 0, -0.58, 0, pv);
        return pv;
      });
      p.head = mesh(G.head, SKIN, 0, by + 0.52, 0);
      if (o.hat) mesh(G.helmet, o.hat, 0, by + 0.54, 0);
      const lab = label(o.label || o.name, o.plate); lab.position.set(0, by + 1.25, 0); g.add(lab);
      const hit = new T.Mesh(G.hit, new T.MeshBasicMaterial({visible: false}));
      hit.position.y = o.seated ? 0.95 : 1.05;
      hit.userData.person = {name: o.name, role: o.role, who: o.who || o.name};
      g.add(hit); hits.push(hit);
      if (o.scale) g.scale.setScalar(o.scale);
      scene.add(g);
      o.g = g; o.p = p;
      people.push(o);
      return o;
    }

    // ishchilar (erkaklar): to'q sariq jilet va sariq kaska, stellajlar orasidagi yo'laklarda yuradi
    const lanes = [[-19.25, -11, 9], [-13.75, -11, 9], [-8.5, -12, 10]];
    const ppl = data.people || [];
    const workers = data.people ? ppl.filter(x => x.role === 'ishchi').map(x => x.n).slice(0, 9) : (data.workers || []).slice(0, 6);
    workers.forEach((name, i) => {
      const [x, z0, z1] = lanes[i % 3], L = z1 - z0;
      const o = make({role: 'ombor', name, who: name, shirt: '#f97316', pants: '#1f2937', hat: '#facc15', plate: '#c2410c',
        walk: {x, z0, z1, speed: 1.0 + (i % 3) * 0.2, off: (Math.floor(i / 3) % 2 ? L : 0) + i * 2}});
      o.g.position.set(x, 0, z0);
    });

    // tikuvchilar: tikuv stollarida o'tirib ishlaydi
    const seats = [];
    [-3, 1.5, 6].forEach(x => [-11, -6.5, -2, 2.5, 7].forEach(z => seats.push([x, z + 0.9])));
    const shirts = ['#a78bfa', '#f472b6', '#34d399', '#60a5fa', '#fbbf24'];
    const list = data.people || [];
    const todayMade = (data.tayyor && data.tayyor.today) || {};
    const tayLabel = n => todayMade[n] ? n + ' · ' + todayMade[n] : n;   // bugun tikkan soni ismi yonida
    const sewers = list.filter(x => x.role === 'tikuvchi').map(x => x.n).slice(0, 15);
    const n = data.people ? sewers.length : 15;   // eski backend bo'lsa, 15 ta umumiy nom
    for (let i = 0; i < n; i++) {
      const o = make({role: 'tikuv', seated: true, name: sewers[i] || 'Tikuvchi ' + (i + 1), label: tayLabel(sewers[i] || 'Tikuvchi ' + (i + 1)), shirt: shirts[i % shirts.length],
        pants: '#374151', plate: '#6d28d9', off: i * 1.7});
      o.g.position.set(seats[i][0], 0, seats[i][1]);
      o.g.rotation.y = Math.PI;   // stol tomonga qaragan
    }

    // ta'minotchilar: yuk mashinasi yonida, ko'k jilet va oq kaskada turadi
    const suppliers = list.filter(x => x.role === 'taminotchi').map(x => x.n).slice(0, 4);
    const spots = [[11.2, -18.6, Math.PI / 2], [16.8, -18.6, -Math.PI / 2], [11.2, -20.8, Math.PI / 2], [16.8, -20.8, -Math.PI / 2]];
    suppliers.forEach((name, i) => {
      const o = make({role: 'taminotchi', name, who: name, shirt: '#0ea5e9', pants: '#1f2937', hat: '#ffffff', plate: '#0f766e', idle: true, off: i * 2.1});
      o.g.position.set(spots[i][0], 0, spots[i][1]);
      o.g.rotation.y = spots[i][2];
    });

    // rahbar: qora kostyum, binoning hamma yo'laklarini aylanib yuradi
    const path = [[-8.5, 14], [-8.5, -13.3], [-0.75, -13.3], [-0.75, 10.8], [3.75, 10.8], [3.75, -13.3], [10.5, -13.3], [10.5, 10.8],
      [15.25, 10.8], [15.25, -13.3], [20.5, -13.3], [20.5, 14], [-8.5, 14]];
    const seg = [];
    for (let i = 0; i < path.length - 1; i++) seg.push(Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]));
    const total = seg.reduce((a, b) => a + b, 0);
    const bossName = (list.filter(x => x.role === 'rahbar')[0] || {}).n || 'Rahbar';
    const boss = make({role: 'rahbar', name: '★ ' + bossName, who: bossName, shirt: '#111827', pants: '#111827', tie: true, plate: '#111827', scale: 1.08, off: 0});
    boss.g.position.set(path[0][0], 0, path[0][1]);

    const turn = (g, target, dt) => {
      let d = target - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      g.rotation.y += d * Math.min(1, dt * 8);
    };
    const swing = (o, a) => {
      o.p.legs[0].rotation.x = a; o.p.legs[1].rotation.x = -a;
      o.p.arms[0].rotation.x = -a * 0.8; o.p.arms[1].rotation.x = a * 0.8;
    };

    function update(sec, dt) {
      people.forEach(o => {
        if (o.walk) {
          const w = o.walk, L = w.z1 - w.z0, s = (sec * w.speed + w.off) % (2 * L), fwd = s < L;
          o.g.position.set(w.x, 0, fwd ? w.z0 + s : w.z0 + 2 * L - s);
          turn(o.g, fwd ? 0 : Math.PI, dt);
          swing(o, Math.sin(sec * w.speed * 5 + w.off) * 0.55);
        } else if (o.seated) {
          o.p.arms[0].rotation.x = -1.15 + Math.sin(sec * 9 + o.off) * 0.12;
          o.p.arms[1].rotation.x = -1.15 + Math.cos(sec * 7 + o.off) * 0.12;
          o.p.head.rotation.x = 0.15 + Math.sin(sec * 1.3 + o.off) * 0.05;
        } else if (o.idle) {
          o.p.arms[0].rotation.x = Math.sin(sec * 1.5 + o.off) * 0.15;
          o.p.arms[1].rotation.x = -Math.sin(sec * 1.5 + o.off) * 0.15;
          o.p.head.rotation.y = Math.sin(sec * 0.7 + o.off) * 0.4;
        } else if (o === boss) {
          let d = (sec * 1.5) % total, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const a = path[i], b = path[i + 1], k = seg[i] ? d / seg[i] : 0;
          o.g.position.set(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k);
          turn(o.g, Math.atan2(b[0] - a[0], b[1] - a[1]), dt);
          swing(o, Math.sin(sec * 7) * 0.5);
        }
      });
    }
    return {hits, update};
  }
  return {add};
})();

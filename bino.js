// 1-bosqich: ombor binosi va ikki kamera rejimi (three.js r128)
const Bino = (() => {
  function show(el) {
    if (!window.THREE) { el.textContent = '3D yuklanmadi. Qayta oching.'; return; }
    const T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, 0.1, 300);
    scene.background = new T.Color('#aebfd4');
    const ren = new T.WebGLRenderer({antialias: true});
    ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true; el.appendChild(ren.domElement);
    scene.add(new T.HemisphereLight(0xffffff, 0x555a66, 0.8));
    const sun = new T.DirectionalLight(0xfff1d6, 0.6); sun.position.set(18, 30, 14); sun.castShadow = true;
    Object.assign(sun.shadow.camera, {left: -32, right: 32, top: 24, bottom: -24, far: 90});
    sun.shadow.mapSize.set(2048, 2048); scene.add(sun);

    // bir xil rangli qutilar bitta InstancedMesh bo'ladi (tez ishlashi uchun)
    const parts = {}, walls = [];
    const b = (col, x, y, z, sx, sy, sz) => (parts[col] = parts[col] || []).push([x, y, z, sx, sy, sz]);
    const block = (x, z, sx, sz) => walls.push([x - sx / 2 - 0.35, x + sx / 2 + 0.35, z - sz / 2 - 0.35, z + sz / 2 + 0.35]);

    b('#8f959c', 0, -0.15, 0, 50, 0.3, 32);
    b('#d9dde2', 0, 3.5, -16, 50, 7, 0.3); b('#d9dde2', -25, 3.5, 0, 0.3, 7, 32); b('#d9dde2', 25, 3.5, 0, 0.3, 7, 32);
    b('#c4c9d1', 0, 0.5, 16, 50, 1, 0.3);
    for (let x = -24; x <= 24; x += 8) {
      [-15.6, 15.6].forEach(z => { b('#4b5563', x, 3.8, z, 0.3, 7.6, 0.3); block(x, z, 0.3, 0.3); });
      b('#4b5563', x, 7.6, 0, 0.18, 0.25, 31.4);
      [-8, 0, 8].forEach(z => b('#fffbe0', x, 7.4, z, 0.4, 0.1, 2.2));
    }
    // zonalar poli va xavfsizlik chiziqlari
    [[-15.5, '#7f9bb8'], [1, '#b8a97f'], [17, '#7fb893']].forEach(([x, c], i) => b(c, x, 0.02, -1, [17, 14, 15][i], 0.02, 27));
    [-6.5, 8.8].forEach(x => b('#ffd21f', x, 0.05, 0, 0.18, 0.03, 31));
    b('#ffd21f', 0, 0.05, 12.8, 49, 0.03, 0.18);

    const cartons = ['#b98a55', '#c99a62', '#a9794b'], rolls = ['#d64545', '#3b78d8', '#3f9e63', '#e0c04a'];
    [[-22, 0], [-16.5, 0], [-11, 0], [12.5, 1], [18, 1], [23, 1]].forEach(([x, done], r) => {
      for (let z = -13; z <= 7; z += 4) {
        [-0.7, 0.7].forEach(dx => { b('#6b7280', x + dx, 2.8, z, 0.12, 5.6, 0.12); b('#ffd21f', x + dx, 0.25, z, 0.3, 0.5, 0.3); });
        if (z === 7) continue;
        [0.15, 1.9, 3.65, 5.4].forEach((y, l) => {
          [-0.7, 0.7].forEach(dx => b('#ea580c', x + dx, y, z + 2, 0.1, 0.18, 4));
          if (l === 3) return;
          [1, 3].forEach((dz, j) => {
            const n = r + l + j + (z + 13) / 4;
            b('#a8753f', x, y + 0.16, z + dz, 1.4, 0.14, 1.7);
            if (!done && n % 4 === 0) [-0.35, 0.35].forEach((o, k) => b(rolls[(n + k) % 4], x + o, y + 0.55, z + dz, 0.6, 0.62, 1.55));
            else b(done ? '#d8b98a' : cartons[n % 3], x, y + 0.28 + (0.9 + n % 3 * 0.2) / 2, z + dz, 1.25, 0.9 + n % 3 * 0.2, 1.45);
          });
        });
      }
      block(x, -3, 1.6, 20);
    });
    // tikuv bo'limi: stollar, mashinalar, o'rindiqlar
    [-3, 1.5, 6].forEach(x => [-11, -6.5, -2, 2.5, 7].forEach(z => {
      b('#d7c4a3', x, 0.85, z, 1.8, 0.12, 1); b('#374151', x, 0.42, z, 1.5, 0.84, 0.12);
      b('#f3f4f6', x, 1.12, z - 0.1, 0.8, 0.22, 0.28); b('#f3f4f6', x + 0.32, 1.32, z - 0.1, 0.16, 0.3, 0.28);
      b('#2563eb', x, 0.5, z + 0.9, 0.55, 0.12, 0.55); block(x, z, 1.8, 1);
    }));
    // yuklash eshiklari va yuk mashinasi, pogruzchik
    [-14, 0, 14].forEach(x => { b('#374151', x, 2, -15.8, 4.4, 4, 0.1); b('#ffd21f', x, 4.15, -15.75, 4.8, 0.25, 0.1); });
    b('#f9fafb', 14, 2.1, -19.5, 3, 2.8, 6); b('#2563eb', 14, 1.5, -23.5, 3, 2.2, 1.8);
    b('#f97316', -6, 0.8, 11, 1.4, 1.1, 2); b('#111827', -6, 1.8, 11.5, 1.2, 1, 0.1);
    b('#111827', -6, 1.5, 9.9, 0.9, 2.6, 0.12); b('#c99a62', -6, 0.8, 9.2, 1.2, 1, 1.1); block(-6, 10.4, 1.5, 3.2);

    const cube = new T.BoxGeometry(1, 1, 1), o = new T.Object3D();
    Object.entries(parts).forEach(([col, list]) => {
      const m = new T.InstancedMesh(cube, col === '#fffbe0' ? new T.MeshBasicMaterial({color: col}) : new T.MeshStandardMaterial({color: col, roughness: 0.75}), list.length);
      list.forEach(([x, y, z, sx, sy, sz], i) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.castShadow = col !== '#fffbe0' && col !== '#d9dde2'; m.receiveShadow = true; scene.add(m);
    });
    [['XOMASHYO OMBORI', -15.5, '#1d4ed8'], ['TIKUV BO‘LIMI', 1.5, '#a16207'], ['TAYYOR MAHSULOT', 17, '#15803d'], ['HEAT ANSOR', 0, '#111827']].forEach(([text, x, col], i) => {
      const c = document.createElement('canvas'); c.width = 640; c.height = 100;
      const d = c.getContext('2d'); d.fillStyle = col; d.fillRect(0, 0, 640, 100);
      d.fillStyle = '#fff'; d.font = 'bold 54px Arial'; d.textAlign = 'center'; d.fillText(text, 320, 70, 620);
      const s = new T.Mesh(new T.PlaneGeometry(8, 1.25), new T.MeshBasicMaterial({map: new T.CanvasTexture(c)}));
      s.position.set(x, i < 3 ? 6.4 : 5, i < 3 ? 9 : -15.7); scene.add(s);
    });

    // kamera: «tepadan» va «ichkarida»
    let walk = false, yaw = 0.5, pitch = 0.85, dist = 48, fyaw = 0, fpitch = 0;
    const target = new T.Vector3(0, 0, 0), me = new T.Vector3(-13.7, 1.7, 13.5), look = new T.Vector3(), eye = new T.Vector3();
    cam.position.set(30, 45, 50);
    const keys = {}, pts = new Map();
    const down = e => { if (!/INPUT|SELECT/.test(e.target.tagName) && /^(Key[WASD]|Arrow)/.test(e.code)) { keys[e.code] = true; e.preventDefault(); } };
    const up = e => { keys[e.code] = false; };
    addEventListener('keydown', down); addEventListener('keyup', up);
    const cv = ren.domElement; cv.style.touchAction = 'none';
    const zoom = k => { dist = Math.max(8, Math.min(90, dist * k)); };
    const pan = (dx, dy) => {
      const s = dist / 700;
      target.x = Math.max(-24, Math.min(24, target.x - (Math.cos(yaw) * dx + Math.sin(yaw) * dy) * s));
      target.z = Math.max(-16, Math.min(16, target.z + (Math.sin(yaw) * dx - Math.cos(yaw) * dy) * s));
    };
    cv.onpointerdown = e => { pts.set(e.pointerId, e); cv.setPointerCapture(e.pointerId); };
    cv.onpointerup = cv.onpointercancel = e => pts.delete(e.pointerId);
    cv.oncontextmenu = e => e.preventDefault();
    cv.onpointermove = e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.clientX, dy = e.clientY - p.clientY;
      if (pts.size === 2 && !walk) {
        const q = [...pts.values()].find(v => v.pointerId !== e.pointerId);
        zoom(Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY) / (Math.hypot(e.clientX - q.clientX, e.clientY - q.clientY) || 1));
        pan(dx / 2, dy / 2);
      } else if (walk) { fyaw += dx * 0.005; fpitch = Math.max(-1, Math.min(1, fpitch + dy * 0.004)); }
      else if (e.buttons === 2 || e.shiftKey) pan(dx, dy);
      else { yaw -= dx * 0.006; pitch = Math.max(0.15, Math.min(1.5, pitch + dy * 0.005)); }
      pts.set(e.pointerId, e);
    };
    cv.onwheel = e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); };

    const button = (text, css, parent) => { const x = document.createElement('button'); x.textContent = text; x.style.cssText = css; (parent || el).appendChild(x); return x; };
    const mode = button('Ichiga kirish', 'position:absolute;left:8px;top:8px;background:#c6f432;color:#15200a;font-weight:700');
    const pad = document.createElement('div'); pad.style.cssText = 'position:absolute;right:8px;bottom:8px;display:none;grid-template-columns:repeat(3,48px);gap:4px';
    el.appendChild(pad);
    [['▲', 'ArrowUp', 2, 1], ['◀', 'KeyA', 1, 2], ['▼', 'ArrowDown', 2, 2], ['▶', 'KeyD', 3, 2]].forEach(([t, code, c, r]) => {
      const x = button(t, 'touch-action:none;grid-column:' + c + ';grid-row:' + r, pad);
      x.onpointerdown = () => { keys[code] = true; };
      x.onpointerup = x.onpointerleave = x.onpointercancel = () => { keys[code] = false; };
    });
    mode.onclick = () => { walk = !walk; pad.style.display = walk ? 'grid' : 'none'; mode.textContent = walk ? 'Tepadan ko‘rish' : 'Ichiga kirish'; };

    const free = (x, z) => Math.abs(x) < 24.4 && Math.abs(z) < 15.4 && !walls.some(w => x > w[0] && x < w[1] && z > w[2] && z < w[3]);
    let prev = 0;
    (function frame(t) {
      if (!el.isConnected) { removeEventListener('keydown', down); removeEventListener('keyup', up); ren.dispose(); ren.forceContextLoss(); return; }
      const dt = Math.min(0.05, ((t || 0) - prev) / 1000); prev = t || 0;
      const w = el.clientWidth, h = el.clientHeight, s = ren.getSize(new T.Vector2());
      if (s.x !== w || s.y !== h) { ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (walk) {
        const f = ((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0)) * 6 * dt;
        const r = ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)) * 6 * dt;
        const nx = me.x - Math.sin(fyaw) * f + Math.cos(fyaw) * r, nz = me.z - Math.cos(fyaw) * f - Math.sin(fyaw) * r;
        if (free(nx, me.z)) me.x = nx;
        if (free(me.x, nz)) me.z = nz;
        eye.copy(me);
        look.lerp(new T.Vector3(me.x - Math.sin(fyaw) * 5, 1.7 + fpitch * 4, me.z - Math.cos(fyaw) * 5), 0.25);
      } else {
        const far = dist * Math.max(1, 1.1 / cam.aspect);
        eye.set(target.x + Math.sin(yaw) * Math.cos(pitch) * far, Math.sin(pitch) * far, target.z + Math.cos(yaw) * Math.cos(pitch) * far);
        look.lerp(target, 0.15);
      }
      cam.position.lerp(eye, 0.12); cam.lookAt(look);
      ren.render(scene, cam);
      requestAnimationFrame(frame);
    })();
  }
  return {show};
})();

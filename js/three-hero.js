/* ==========================================================================
   IBRAHIM Natural Honey — Scène 3D du hero (Three.js local, gratuit)
   Décor abstrait : alvéoles hexagonales dorées, gouttes de miel, bulles et
   poussière lumineuse. Adapté au mode nuit, au RTL et au mobile.
   Respecte prefers-reduced-motion et s'efface proprement sans WebGL.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('hero-3d');
  var stage = document.getElementById('hero-3d-stage');
  if (!canvas || !stage || !window.THREE) return;

  var hero = stage.closest('.hero') || stage.parentNode;
  var docEl = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var finePointer = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    return;
  }

  try {
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    camera.position.set(0, 0, 10);

    /* ---------- Lumières ---------- */
    var hemiLight = new THREE.HemisphereLight(0xfff2d5, 0x4a2a10, 0.9);
    scene.add(hemiLight);

    var keyLight = new THREE.DirectionalLight(0xffe4ad, 1.2);
    keyLight.position.set(-4, 6, 8);
    scene.add(keyLight);

    var rimLight = new THREE.DirectionalLight(0xffc36b, 0.65);
    rimLight.position.set(5, -3, 4);
    scene.add(rimLight);

    var glowLight = new THREE.PointLight(0xffb23e, 1.5, 16, 2);
    glowLight.position.set(1.5, 0.4, 3.2);
    scene.add(glowLight);

    /* ---------- Matériaux ---------- */
    var honeyMat = new THREE.MeshPhysicalMaterial({
      color: 0xd28a16,
      metalness: 0.22,
      roughness: 0.3,
      clearcoat: 0.85,
      clearcoatRoughness: 0.2,
      emissive: 0x4f2a05,
      emissiveIntensity: 0.2,
      reflectivity: 0.5,
      transparent: false
    });

    var glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6ad3a,
      metalness: 0.06,
      roughness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      emissive: 0x6f450c,
      emissiveIntensity: 0.16,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      reflectivity: 0.45
    });

    var dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xd88f18,
      metalness: 0.1,
      roughness: 0.13,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      emissive: 0x703f06,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0.9
    });

    var bubbleGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd28d1c,
      metalness: 0.15,
      roughness: 0.1,
      clearcoat: 0.85,
      clearcoatRoughness: 0.07,
      emissive: 0x6c3f07,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    });

    var bubbleClearMat = new THREE.MeshPhysicalMaterial({
      color: 0xe9b95a,
      metalness: 0.04,
      roughness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.06,
      emissive: 0x6d470f,
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });

    var edgeMat = new THREE.LineBasicMaterial({
      color: 0x9e6817,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });

    /* ---------- Textures procédurales (aucun asset externe) ---------- */
    function makeGlowTexture() {
      var c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      var ctx = c.getContext('2d');
      var g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, 'rgba(255, 218, 136, 0.85)');
      g.addColorStop(0.42, 'rgba(255, 184, 72, 0.28)');
      g.addColorStop(1, 'rgba(255, 184, 72, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    }

    /* ---------- Alvéoles hexagonales extrudées ---------- */
    var CELL_R = 0.585;
    var BEVEL = 0.04;
    var OUTER_R = CELL_R + BEVEL;
    var SPACING_X = Math.sqrt(3) * OUTER_R * 1.035;
    var SPACING_Y = 1.5 * OUTER_R * 1.035;

    var hexShape = new THREE.Shape();
    for (var hi = 0; hi < 6; hi++) {
      var ha = Math.PI / 6 + hi * Math.PI / 3;
      var hx = Math.cos(ha) * CELL_R;
      var hy = Math.sin(ha) * CELL_R;
      if (hi === 0) hexShape.moveTo(hx, hy);
      else hexShape.lineTo(hx, hy);
    }
    hexShape.closePath();

    var hexGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.28,
      steps: 1,
      curveSegments: 1,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: BEVEL,
      bevelSegments: 1
    });
    hexGeo.translate(0, 0, -0.14);
    var hexEdgesGeo = new THREE.EdgesGeometry(hexGeo, 28);

    var world = new THREE.Group();
    scene.add(world);

    var cluster = new THREE.Group();
    world.add(cluster);

    var halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: 0xf2b341,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending
    }));
    halo.scale.set(6.4, 6.4, 1);
    halo.position.set(0, 0, -1.1);
    halo.renderOrder = -10;
    cluster.add(halo);

    var cellsGroup = new THREE.Group();
    cluster.add(cellsGroup);

    /* Coordonnées axiales : centre + couronne 1 + couronne 2 (19 alvéoles). */
    var axialCells = [
      [0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1],
      [2, 0], [2, -1], [2, -2], [1, -2], [0, -2], [-1, -1],
      [-2, 0], [-2, 1], [-2, 2], [-1, 2], [0, 2], [1, 1]
    ];
    var glassIndexes = { 1: true, 4: true, 8: true, 11: true, 12: true, 16: true, 18: true };
    var cells = [];

    axialCells.forEach(function (ax, i) {
      var x = SPACING_X * (ax[0] + ax[1] / 2);
      var y = SPACING_Y * ax[1];
      var isGlass = !!glassIndexes[i];
      var mesh = new THREE.Mesh(hexGeo, isGlass ? glassMat : honeyMat);
      var z = ((i % 5) * 0.055) - 0.11 + (isGlass ? 0.08 : 0);
      mesh.position.set(x, y, z);
      mesh.rotation.z = (i % 3 === 0) ? 0 : ((i % 2) ? 0.025 : -0.025);
      if (isGlass) {
        mesh.scale.z = 0.42;
        mesh.renderOrder = 2;
      } else {
        mesh.renderOrder = 1;
      }
      var edges = new THREE.LineSegments(hexEdgesGeo, edgeMat);
      edges.renderOrder = 3;
      mesh.add(edges);
      cellsGroup.add(mesh);
      cells.push({ mesh: mesh, x: x, y: y, z: z, phase: i * 0.73, glass: isGlass });
    });

    /* ---------- Gouttes de miel ---------- */
    var dropGeo = (function () {
      var pts = [];
      for (var i = 0; i <= 20; i++) {
        var t = i / 20;
        var r = 0.32 * Math.sin(Math.PI * t) * (1 - 0.32 * t);
        pts.push(new THREE.Vector2(Math.max(r, 0.001), -0.46 + t * 0.94));
      }
      return new THREE.LatheGeometry(pts, 24);
    })();

    var dropDefs = [
      { x: -2.18, y: 1.1, z: 0.95, s: 0.78, rz: 0.42, phase: 0.4 },
      { x: 2.22, y: -0.86, z: 1.2, s: 0.54, rz: -0.5, phase: 2.1 },
      { x: -1.62, y: -1.55, z: 0.65, s: 0.4, rz: 0.2, phase: 3.3 }
    ];
    var drops = dropDefs.map(function (d) {
      var mesh = new THREE.Mesh(dropGeo, dropMat);
      mesh.position.set(d.x, d.y, d.z);
      mesh.scale.set(d.s, d.s, d.s);
      mesh.rotation.z = d.rz;
      mesh.renderOrder = 4;
      cluster.add(mesh);
      return { mesh: mesh, y: d.y, x: d.x, phase: d.phase };
    });

    /* ---------- Bulles dorées ---------- */
    var bubbleGeo = new THREE.SphereGeometry(1, 20, 14);
    var bubbleDefs = [
      [-2.5, 0.62, 0.9, 0.18, 0],
      [-1.76, 1.88, 0.45, 0.12, 1],
      [1.96, 1.58, 1.0, 0.24, 0],
      [2.48, -0.34, 0.62, 0.14, 1],
      [-2.32, -1.24, 1.18, 0.2, 0],
      [0.2, 2.12, 0.78, 0.16, 1],
      [0.42, -2.16, 1.0, 0.22, 0],
      [2.32, 1.94, 0.22, 0.1, 1]
    ];
    var bubbles = bubbleDefs.map(function (b, i) {
      var mesh = new THREE.Mesh(bubbleGeo, b[4] ? bubbleClearMat : bubbleGoldMat);
      mesh.position.set(b[0], b[1], b[2]);
      mesh.scale.set(b[3], b[3], b[3]);
      mesh.renderOrder = 5;
      cluster.add(mesh);
      return { mesh: mesh, x: b[0], y: b[1], z: b[2], phase: i * 1.17 };
    });

    /* ---------- Poussière lumineuse ---------- */
    function seeded(i) {
      var v = Math.sin(i * 12.9898) * 43758.5453;
      return v - Math.floor(v);
    }
    var DUST_COUNT = 64;
    var dustPositions = new Float32Array(DUST_COUNT * 3);
    for (var pi = 0; pi < DUST_COUNT; pi++) {
      dustPositions[pi * 3] = (seeded(pi * 1.3 + 1) - 0.5) * 7.4;
      dustPositions[pi * 3 + 1] = (seeded(pi * 2.7 + 2) - 0.5) * 4.6;
      dustPositions[pi * 3 + 2] = (seeded(pi * 4.1 + 3) - 0.5) * 2.4;
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    var dustMat = new THREE.PointsMaterial({
      color: 0xc6861d,
      size: 0.05,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    var dust = new THREE.Points(dustGeo, dustMat);
    dust.renderOrder = 6;
    cluster.add(dust);

    /* ---------- État & interactions ---------- */
    var pointerX = 0;
    var pointerY = 0;
    var targetX = 0;
    var targetY = 0;
    var baseX = 0;
    var baseY = 0;
    var baseRotY = 0;
    var haloOpacity = 0.22;
    var rafId = 0;
    var startTime = null;
    var hasRendered = false;
    var heroVisible = true;
    var resizeRaf = 0;

    function applySceneTheme() {
      var dark = docEl.getAttribute('data-theme') === 'dark';

      honeyMat.color.set(dark ? 0xf5b13c : 0xd28a16);
      honeyMat.emissive.set(dark ? 0x9a5306 : 0x4f2a05);
      honeyMat.emissiveIntensity = dark ? 0.55 : 0.2;

      glassMat.color.set(dark ? 0xffcb63 : 0xe6ad3a);
      glassMat.emissive.set(dark ? 0xb46608 : 0x6f450c);
      glassMat.emissiveIntensity = dark ? 0.5 : 0.16;
      glassMat.opacity = dark ? 0.42 : 0.34;

      dropMat.color.set(dark ? 0xffbc3f : 0xd88f18);
      dropMat.emissive.set(dark ? 0xc26b09 : 0x703f06);
      dropMat.emissiveIntensity = dark ? 0.5 : 0.2;

      bubbleGoldMat.color.set(dark ? 0xffc247 : 0xd28d1c);
      bubbleClearMat.color.set(dark ? 0xffdf9c : 0xe9b95a);
      bubbleGoldMat.opacity = dark ? 0.62 : 0.52;
      bubbleClearMat.opacity = dark ? 0.28 : 0.32;

      edgeMat.color.set(dark ? 0xffe7b1 : 0x9e6817);
      edgeMat.opacity = dark ? 0.7 : 0.62;

      dustMat.color.set(dark ? 0xffe2a2 : 0xc6861d);
      dustMat.opacity = dark ? 0.65 : 0.55;
      dustMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      dustMat.needsUpdate = true;

      halo.material.color.set(dark ? 0xffc86a : 0xf2b341);
      haloOpacity = dark ? 0.3 : 0.18;
      halo.material.opacity = haloOpacity;

      keyLight.intensity = dark ? 1.05 : 1.2;
      rimLight.intensity = dark ? 0.9 : 0.65;
      glowLight.intensity = dark ? 1.85 : 1.45;
      glowLight.color.set(dark ? 0xffb84d : 0xffc46b);
    }

    function layout() {
      var w = Math.max(1, stage.clientWidth);
      var h = Math.max(1, stage.clientHeight);
      if (w < 2 || h < 2) return;

      var compact = window.innerWidth <= 980;
      var dprCap = compact ? 1.5 : 1.75;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(w, h, false);

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      var vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.position.z;
      var vw = vh * camera.aspect;
      var rtl = docEl.dir === 'rtl';
      var side = rtl ? -1 : 1;

      if (compact) {
        baseX = 0;
        baseY = -0.04;
        baseRotY = side * 0.2;
        cluster.scale.set(0.8, 0.8, 0.8);
      } else {
        baseX = side * Math.min(vw * 0.245, 3.05);
        baseY = 0;
        baseRotY = -side * 0.42;
        var s = Math.max(0.86, Math.min(0.96, w / 1400));
        cluster.scale.set(s, s, s);
      }

      cluster.position.set(baseX, baseY, 0);
      cluster.rotation.set(0.13, baseRotY, 0.02);
      kick();
    }

    function queueLayout() {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        layout();
      });
    }

    function renderFrame(t) {
      var ease = reduceMotion ? 1 : 0.07;
      pointerX += (targetX - pointerX) * ease;
      pointerY += (targetY - pointerY) * ease;

      cluster.position.y = baseY + Math.sin(t * 0.65) * 0.065 * (reduceMotion ? 0 : 1);
      world.rotation.x = pointerY * 0.1;
      world.rotation.y = pointerX * 0.14;
      cluster.rotation.y = baseRotY + Math.sin(t * 0.22) * 0.045 * (reduceMotion ? 0 : 1);

      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        c.mesh.position.z = c.z + Math.sin(t * 0.85 + c.phase) * 0.032 * (reduceMotion ? 0 : 1);
        c.mesh.rotation.z = (i % 3 === 0 ? 0 : ((i % 2) ? 0.025 : -0.025)) +
          Math.sin(t * 0.4 + c.phase) * 0.02 * (reduceMotion ? 0 : 1);
      }

      for (var d = 0; d < drops.length; d++) {
        var dr = drops[d];
        dr.mesh.position.y = dr.y + Math.sin(t * 0.7 + dr.phase) * 0.085 * (reduceMotion ? 0 : 1);
        dr.mesh.position.x = dr.x + Math.cos(t * 0.45 + dr.phase) * 0.045 * (reduceMotion ? 0 : 1);
        dr.mesh.rotation.y = t * 0.16 * (reduceMotion ? 0 : 1);
      }

      for (var b = 0; b < bubbles.length; b++) {
        var bu = bubbles[b];
        bu.mesh.position.y = bu.y + Math.sin(t * 0.72 + bu.phase) * 0.1 * (reduceMotion ? 0 : 1);
        bu.mesh.position.x = bu.x + Math.cos(t * 0.48 + bu.phase) * 0.055 * (reduceMotion ? 0 : 1);
      }

      dust.rotation.z = t * 0.016 * (reduceMotion ? 0 : 1);
      dust.position.y = Math.sin(t * 0.4) * 0.03 * (reduceMotion ? 0 : 1);
      halo.material.opacity = haloOpacity * (0.92 + Math.sin(t * 0.8) * 0.08);

      renderer.render(scene, camera);

      if (!hasRendered) {
        hasRendered = true;
        canvas.classList.add('is-ready');
      }
    }

    function loop(now) {
      rafId = 0;
      if (!heroVisible || document.hidden) return;
      if (startTime === null) startTime = now;
      renderFrame((now - startTime) / 1000);
      if (!reduceMotion) rafId = requestAnimationFrame(loop);
    }

    function kick() {
      if (!heroVisible || document.hidden) return;
      if (reduceMotion) {
        renderFrame(0);
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

    if (finePointer) {
      hero.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        targetX = (e.clientX / window.innerWidth) * 2 - 1;
        targetY = (e.clientY / window.innerHeight) * 2 - 1;
      }, { passive: true });
      hero.addEventListener('pointerleave', function () {
        targetX = 0;
        targetY = 0;
      }, { passive: true });
    }

    window.addEventListener('resize', queueLayout, { passive: true });
    if (window.ResizeObserver) {
      new ResizeObserver(queueLayout).observe(stage);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = !!(entries[0] && entries[0].isIntersecting);
        if (heroVisible) kick();
      }, { threshold: 0.02 }).observe(hero);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) kick();
    });

    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      canvas.classList.remove('is-ready');
    });

    if (window.MutationObserver) {
      new MutationObserver(function () {
        applySceneTheme();
        queueLayout();
      }).observe(docEl, { attributes: true, attributeFilter: ['data-theme', 'dir', 'lang'] });
    }

    applySceneTheme();
    layout();
  } catch (err) {
    canvas.classList.remove('is-ready');
  }
})();

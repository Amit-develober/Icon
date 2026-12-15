import * as THREE from 'three';

const host = document.getElementById('atom');
// Keep the mobile layout clean and avoid initializing WebGL on small screens.
if (host && !window.matchMedia('(max-width: 700px)').matches) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 10.8);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (error) {
    host.classList.add('webgl-unavailable');
    console.warn('The interactive atom could not start; showing the lightweight fallback.', error);
    renderer = null;
  }
  if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.domElement.setAttribute('aria-label', 'Animated three-dimensional atom with orbiting electrons');
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;outline:none';
  host.appendChild(renderer.domElement);
  host.classList.add('webgl-ready');

  scene.add(new THREE.AmbientLight(0xcaff82, 0.55));
  const key = new THREE.PointLight(0xeaffb4, 95, 18);
  key.position.set(-3.2, 4.1, 5.2);
  scene.add(key);
  const rim = new THREE.PointLight(0x9bdf18, 70, 16);
  rim.position.set(3.5, -2.8, -3.5);
  scene.add(rim);

  const atom = new THREE.Group();
  scene.add(atom);

  // Soft luminous aura behind the nucleus.
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x9cdb18, transparent: true, opacity: 0.075, side: THREE.BackSide, depthWrite: false })
  );
  atom.add(aura);

  // Compact nucleus: tiny luminous proton/neutron beads, not a large central ball.
  const nucleus = new THREE.Group();
  const nucleonMaterials = [
    new THREE.MeshPhysicalMaterial({ color: 0xdfff83, emissive: 0x638d0b, emissiveIntensity: 0.8, metalness: 0.12, roughness: 0.22, clearcoat: 1 }),
    new THREE.MeshPhysicalMaterial({ color: 0xb5d8a0, emissive: 0x29451b, emissiveIntensity: 0.35, metalness: 0.18, roughness: 0.28, clearcoat: 1 })
  ];
  const nucleonPositions = [
    [0,0,0],[0.105,0.045,0.045],[-0.09,0.075,-0.04],[0.045,-0.11,-0.045],
    [-0.11,-0.06,0.07],[0.02,0.13,0.075],[0.12,-0.025,-0.09],[-0.035,-0.04,-0.13]
  ];
  nucleonPositions.forEach((pos, i) => {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), nucleonMaterials[i % 2]);
    bead.position.set(...pos);
    nucleus.add(bead);
  });
  atom.add(nucleus);

  const orbitSpecs = [
    { rx: 2.55, ry: 0.98, rot: [-0.48, 0.12, -0.52], speed: 0.72, phase: 0.05 },
    { rx: 2.5, ry: 1.02, rot: [0.88, 0.28, 0.78], speed: -0.58, phase: 2.25 },
    { rx: 2.48, ry: 0.96, rot: [1.42, -0.58, -0.12], speed: 0.49, phase: 4.1 },
    { rx: 2.78, ry: 0.78, rot: [-1.12, 0.72, 0.34], speed: -0.38, phase: 1.35 },
    { rx: 2.25, ry: 1.18, rot: [0.34, -1.02, 1.18], speed: 0.31, phase: 3.25 }
  ];
  const electronRigs = [];

  orbitSpecs.forEach((spec, index) => {
    const orbit = new THREE.Group();
    orbit.rotation.set(...spec.rot);
    atom.add(orbit);

    const curve = new THREE.EllipseCurve(0, 0, spec.rx, spec.ry, 0, Math.PI * 2, false, 0);
    const points = curve.getPoints(240).map(p => new THREE.Vector3(p.x, p.y, 0));
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: index === 1 ? 0xeaffbd : 0xb9ed45,
      transparent: true, opacity: index === 1 ? 0.88 : 0.66
    });
    const line = new THREE.LineLoop(geometry, material);
    orbit.add(line);

    // A restrained second pass creates a soft luminous edge without heavy bloom.
    const glowLine = new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({
      color: 0x9ad51c, transparent: true, opacity: 0.13
    }));
    glowLine.scale.set(1.012, 1.025, 1);
    orbit.add(glowLine);

    const electron = new THREE.Group();
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(index === 1 ? 0.105 : 0.09, 32, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0xe5ff9b, emissive: 0x9bd817, emissiveIntensity: 2.3,
        metalness: 0.05, roughness: 0.16, clearcoat: 1
      })
    );
    electron.add(ball);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xbfff37, transparent: true, opacity: 0.16, depthWrite: false })
    );
    electron.add(halo);
    orbit.add(electron);
    electronRigs.push({ electron, curve, phase: spec.phase, speed: spec.speed });
  });

  // Fine floating dust adds depth without distracting from the atom.
  const dustGeometry = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(42 * 3);
  for (let i = 0; i < 42; i++) {
    const a = Math.random() * Math.PI * 2;
    const radius = 3.2 + Math.random() * 1.65;
    dustPositions[i * 3] = Math.cos(a) * radius;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.8;
  }
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0xb6e94a, size: 0.025, transparent: true, opacity: 0.42 }));
  scene.add(dust);

  let targetX = 0, targetY = 0, smoothX = 0, smoothY = 0;
  let spinBoostUntil = 0;
  const triggerSpin = () => {
    spinBoostUntil = performance.now() + 2600;
    host.classList.remove('is-active');
    void host.offsetWidth;
    host.classList.add('is-active');
  };
  host.addEventListener('click', triggerSpin);
  host.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); triggerSpin(); }
  });
  const onPointerMove = event => {
    const rect = host.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.72;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.58;
  };
  const resetPointer = () => { targetX = 0; targetY = 0; };
  host.addEventListener('pointermove', onPointerMove);
  host.addEventListener('pointerleave', resetPointer);
  host.addEventListener('pointercancel', resetPointer);

  const clock = new THREE.Clock();
  let frame = 0;
  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  let visible = true;
  const visibility = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; });
  visibility.observe(host);

  function animate() {
    if (!prefersReduced) frame = requestAnimationFrame(animate);
    if (!visible || document.hidden) return;
    const delta = Math.min(clock.getDelta(), 0.04);
    const t = clock.elapsedTime;
    smoothX += (targetX - smoothX) * 0.045;
    smoothY += (targetY - smoothY) * 0.045;

    if (!prefersReduced) {
      const boost = performance.now() < spinBoostUntil ? 1.05 : 0.16;
      atom.rotation.y += delta * boost;
      atom.rotation.x += (smoothY * 0.12 - atom.rotation.x) * 0.035;
      atom.rotation.z += (smoothX * 0.10 - atom.rotation.z) * 0.035;
      nucleus.scale.setScalar(1 + Math.sin(t * 1.25) * 0.035);
      aura.material.opacity = 0.065 + (Math.sin(t * 1.4) + 1) * 0.012;
      dust.rotation.y = t * 0.018;
    }
    electronRigs.forEach((rig, i) => {
      const p = prefersReduced ? rig.phase : ((rig.phase + t * rig.speed * 0.16) % 1 + 1) % 1;
      const point = rig.curve.getPoint(p);
      rig.electron.position.set(point.x, point.y, 0);
      if (!prefersReduced) {
        const pulse = 1 + Math.sin(t * 3.2 + i * 1.8) * 0.06;
        rig.electron.scale.setScalar(pulse);
      }
    });
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibility.disconnect();
    host.removeEventListener('pointermove', onPointerMove);
    host.removeEventListener('pointerleave', resetPointer);
    host.removeEventListener('click', triggerSpin);
  }, { once: true });
  }
}

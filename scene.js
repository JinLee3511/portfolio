// Hero panel: tires ride a conveyor, pass an RFID gate, get logged with their
// production lot, and are stacked. The log below the canvas is the "backend" side.
import * as THREE from "three";

const canvas = document.getElementById("scene");
const panel = canvas.closest(".panel");
const logList = document.querySelector("[data-log]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Scan log ---------------------------------------------------------------
const LOG_LINES = 5;
const TIRES_PER_LOT = 4;
let serial = 1041;

function lotFor(n) {
  const batch = Math.floor(n / TIRES_PER_LOT);
  return `LOT-1211-${String.fromCharCode(65 + (batch % 26))}`;
}

function logScan() {
  const n = serial++;
  const time = new Date().toTimeString().slice(0, 8);
  const li = document.createElement("li");
  const path = document.createElement("span");
  path.className = "path";
  path.textContent = "POST /scans  ";
  li.append(`${time}  `, path, `tire=TR-${String(n).padStart(6, "0")}  `);
  const lot = document.createElement("span");
  lot.className = "lot";
  lot.textContent = lotFor(n);
  const ok = document.createElement("span");
  ok.className = "ok";
  ok.textContent = "  201";
  li.append(lot, ok);
  logList.append(li);
  while (logList.children.length > LOG_LINES) logList.firstElementChild.remove();
}

for (let i = 0; i < LOG_LINES; i++) logScan(); // start with a full log

// ---- 3D scene ---------------------------------------------------------------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch {
  panel.classList.add("no-webgl");
}
if (renderer) start();

function start() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const ACCENT = new THREE.Color(0x4ade80);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 100);
  camera.position.set(-2.2, 4.8, 8.2);
  const TARGET = new THREE.Vector3(-0.9, 0.3, 0);
  camera.lookAt(TARGET);

  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-3, 6, 5);
  scene.add(key);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.6);
  rimLight.position.set(4, 2, -4);
  scene.add(rimLight);

  const world = new THREE.Group();
  scene.add(world);

  const BELT_START = -5.4;
  const BELT_END = 1.0;
  const GATE_X = 0.2;
  const STACK_X = 2.6;
  const SPEED = 1.0;

  // Tire geometry, shared
  const R = 0.36; // radius to tube center
  const TUBE = 0.17;
  const tireGeometry = new THREE.TorusGeometry(R, TUBE, 14, 40);
  const rimGeometry = new THREE.CylinderGeometry(R - TUBE * 0.6, R - TUBE * 0.6, TUBE * 1.3, 24);
  rimGeometry.rotateX(Math.PI / 2); // rim axis along z, like the torus
  const rubber = new THREE.MeshStandardMaterial({ color: 0x2b3038, roughness: 0.8 });
  const rimMaterial = new THREE.MeshStandardMaterial({ color: 0x6b7280, metalness: 0.7, roughness: 0.35 });
  const TIRE_HEIGHT = TUBE * 2; // when lying flat
  const TIRE_UPRIGHT_Y = R + TUBE;

  // Conveyor
  const lineMat = new THREE.LineBasicMaterial({ color: 0x3a434e });
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(BELT_END - BELT_START + 0.4, 0.12, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.9 })
  );
  belt.position.set((BELT_START + BELT_END) / 2, -0.06, 0);
  belt.add(new THREE.LineSegments(new THREE.EdgesGeometry(belt.geometry), lineMat));
  world.add(belt);

  const slats = [];
  const slatGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.002, -0.5),
    new THREE.Vector3(0, 0.002, 0.5),
  ]);
  const slatMat = new THREE.LineBasicMaterial({ color: 0x2e353e });
  const SLAT_GAP = 0.35;
  for (let x = BELT_START; x < BELT_END; x += SLAT_GAP) {
    const s = new THREE.Line(slatGeometry, slatMat);
    s.position.x = x;
    world.add(s);
    slats.push(s);
  }

  // RFID gate
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, metalness: 0.5, roughness: 0.5 });
  const post = new THREE.BoxGeometry(0.08, 1.35, 0.08);
  for (const z of [-0.65, 0.65]) {
    const p = new THREE.Mesh(post, gateMat);
    p.position.set(GATE_X, 0.675, z);
    world.add(p);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.42), gateMat);
  bar.position.set(GATE_X, 1.35, 0);
  world.add(bar);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x1f2a22 });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.5), ledMat);
  led.position.set(GATE_X, 1.29, 0);
  world.add(led);
  const beamMat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.28), beamMat);
  beam.rotation.y = Math.PI / 2;
  beam.position.set(GATE_X, 0.64, 0);
  world.add(beam);

  // Stack pallet
  const pallet = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.08, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.9 })
  );
  pallet.position.set(STACK_X, -0.04, 0);
  pallet.add(new THREE.LineSegments(new THREE.EdgesGeometry(pallet.geometry), lineMat));
  world.add(pallet);

  // Tires
  const tires = [];
  const stack = [];
  const MAX_STACK = 6;
  let spawnTimer = 0;
  let glow = 0;

  function spawn() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(tireGeometry, rubber));
    g.add(new THREE.Mesh(rimGeometry, rimMaterial));
    // RFID tag ring: lights up when scanned
    const tagMat = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0 });
    const tag = new THREE.Mesh(new THREE.TorusGeometry(R + TUBE + 0.015, 0.012, 6, 48), tagMat);
    g.add(tag);
    g.position.set(BELT_START, TIRE_UPRIGHT_Y, 0);
    world.add(g);
    tires.push({ g, tagMat, phase: "belt", t: 0, from: new THREE.Vector3(), slot: 0 });
  }

  const stackY = (slot) => TIRE_HEIGHT / 2 + slot * (TIRE_HEIGHT + 0.01);

  function update(dt, live) {
    slats.forEach((s) => {
      s.position.x += SPEED * dt;
      if (s.position.x > BELT_END) s.position.x -= slats.length * SLAT_GAP;
    });

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawn();
      spawnTimer = 1.7;
    }
    glow = Math.max(0, glow - dt * 2.2);

    for (let i = tires.length - 1; i >= 0; i--) {
      const it = tires[i];
      const { g } = it;

      if (it.phase === "belt") {
        g.position.x += SPEED * dt;
        g.rotation.z -= (SPEED / TIRE_UPRIGHT_Y) * dt; // rolling
        if (g.position.x >= GATE_X) {
          g.position.x = GATE_X;
          it.phase = "scan";
          it.t = 0;
          glow = 1;
          if (live) logScan();
        }
      } else if (it.phase === "scan") {
        it.t += dt * 2.2;
        it.tagMat.opacity = Math.min(1, it.t * 2);
        if (it.t >= 1) {
          it.phase = "move";
          it.t = 0;
          it.from.copy(g.position);
          it.startRot = g.rotation.z;
          stack.push(it);
          it.slot = stack.length - 1;
          if (stack.length > MAX_STACK) {
            const old = stack.shift();
            old.phase = "leave";
            old.t = 0;
            stack.forEach((s, k) => (s.slot = k));
          }
        }
      } else if (it.phase === "move") {
        // lift, lay flat, and drop onto the stack
        it.t = Math.min(1, it.t + dt * 1.1);
        const e = ease(it.t);
        g.position.x = THREE.MathUtils.lerp(it.from.x, STACK_X, e);
        g.position.y = THREE.MathUtils.lerp(it.from.y, stackY(it.slot), e) + Math.sin(e * Math.PI) * 0.9;
        g.rotation.x = (Math.PI / 2) * e;
        g.rotation.z = it.startRot * (1 - e);
        it.tagMat.opacity = 1 - e * 0.6;
        if (it.t >= 1) it.phase = "stacked";
      } else if (it.phase === "stacked") {
        g.position.y += (stackY(it.slot) - g.position.y) * Math.min(1, dt * 6);
        it.tagMat.opacity = Math.max(0.15, it.tagMat.opacity - dt * 0.4);
      } else if (it.phase === "leave") {
        // the bottom tire is shipped: slides out the back
        it.t += dt * 1.2;
        g.position.z -= dt * 2;
        g.scale.setScalar(Math.max(0.001, 1 - it.t));
        if (it.t >= 1) {
          world.remove(g);
          it.tagMat.dispose();
          g.children[2].geometry.dispose();
          tires.splice(i, 1);
        }
      }
    }

    beamMat.opacity = glow * 0.22;
    ledMat.color.setRGB(0.12 + glow * 0.17, 0.16 + glow * 0.71, 0.13 + glow * 0.37);
  }

  // Sizing
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  new ResizeObserver(resize).observe(canvas);

  // Small tilt toward the pointer while over the panel
  const pointer = { x: 0, y: 0 };
  panel.addEventListener("pointermove", (e) => {
    const r = panel.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  panel.addEventListener("pointerleave", () => Object.assign(pointer, { x: 0, y: 0 }));

  // Fill the line before the first frame (without writing to the log)
  for (let s = 0; s < 25; s += 1 / 30) update(1 / 30, false);
  resize();

  if (reduceMotion) return;

  const clock = new THREE.Clock();
  const loop = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    update(dt, true);
    world.rotation.y += (pointer.x * 0.1 - world.rotation.y) * 0.05;
    world.rotation.x += (pointer.y * 0.04 - world.rotation.x) * 0.05;
    renderer.render(scene, camera);
  };
  // Only animate while the panel is on screen
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      clock.getDelta();
      renderer.setAnimationLoop(loop);
    } else {
      renderer.setAnimationLoop(null);
    }
  }).observe(panel);
}

function ease(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

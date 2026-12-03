import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

import { glowTexture, skyTexture, tileTexture } from "./textures";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Instance = { p: [number, number, number]; s: [number, number, number] };

function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, list: Instance[]) {
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  list.forEach((it, i) => {
    m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...it.s));
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

function buildTemple(light: boolean) {
  const g = new THREE.Group();
  const rand = seeded(7);
  const std = (color: string, roughness = 0.8, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const M = {
    stone: std("#dba560"),
    stoneDark: std("#b97f3c"),
    granite: std("#a3a2a6", 0.9),
    band: std("#7d9ab3", 0.8),
    red: std("#93321f", 0.85),
    cream: std("#f0dcb8", 0.9),
    gold: std("#f2bf55", 0.3, 0.85),
    dark: std("#120805", 1),
    tree: std("#5e6f3d", 1),
    hill: std("#c9b18f", 1),
  };
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitSphere = new THREE.SphereGeometry(1, 14, 10);
  const box = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };

  // Ground and courtyard
  const groundTex = tileTexture("#c9ae8c", "rgba(120,90,60,0.25)");
  groundTex.repeat.set(160, 160);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);
  const courtTex = tileTexture("#e6d3b6", "rgba(140,110,80,0.4)");
  courtTex.repeat.set(18, 13);
  const court = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 50),
    new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.9 }),
  );
  court.rotation.x = -Math.PI / 2;
  court.position.set(0, 0.03, 6.5);
  g.add(court);

  // Granite base with the entrance
  box(17, 0.8, 12, M.granite, 0, 0.4, 0);
  box(14, 5, 9, M.granite, 0, 3.3, 0);
  box(14.15, 0.4, 9.15, M.band, 0, 5.6, 0);
  box(14.5, 0.3, 9.5, M.stoneDark, 0, 5.95, 0);
  box(2.8, 3.8, 0.4, M.dark, 0, 2.7, 4.42);
  box(0.3, 4.1, 0.5, M.gold, -1.55, 2.85, 4.6);
  box(0.3, 4.1, 0.5, M.gold, 1.55, 2.85, 4.6);
  box(3.9, 0.35, 0.55, M.gold, 0, 4.95, 4.6);
  for (let i = 0; i < 3; i++) box(5.4, 0.27, 1, M.granite, 0, 0.14 + i * 0.27, 7.6 - i * 0.8);

  // The gopuram: tapering tiers, each ringed with niches and little domes
  const niches: Instance[] = [];
  const domes: Instance[] = [];
  const recesses: Instance[] = [];
  const TIERS = 9;
  let y = 6.1;
  let topW = 0;
  for (let i = 0; i < TIERS; i++) {
    const f = i / (TIERS - 1);
    const w = lerp(12.6, 5.4, f);
    const d = lerp(7.9, 3.4, f);
    const h = lerp(1.95, 1.3, f);
    box(w, h, d, M.stone, 0, y + h / 2, 0);
    box(w + 0.55, 0.2, d + 0.55, M.stoneDark, 0, y + h + 0.1, 0);
    const nx = Math.max(3, Math.round(w / 1.25));
    for (let k = 0; k < nx; k++) {
      const x = -w / 2 + ((k + 0.5) * w) / nx;
      for (const z of [d / 2 + 0.14, -(d / 2 + 0.14)]) {
        niches.push({ p: [x, y + h * 0.4, z], s: [(w / nx) * 0.62, h * 0.74, 0.36] });
        domes.push({ p: [x, y + h * 0.8, z], s: [(w / nx) * 0.36, 0.3, 0.3] });
        recesses.push({ p: [x, y + h * 0.36, z + Math.sign(z) * 0.16], s: [(w / nx) * 0.26, h * 0.4, 0.08] });
      }
    }
    const nz = Math.max(2, Math.round(d / 1.25));
    for (let k = 0; k < nz; k++) {
      const z = -d / 2 + ((k + 0.5) * d) / nz;
      for (const x of [w / 2 + 0.14, -(w / 2 + 0.14)]) {
        niches.push({ p: [x, y + h * 0.4, z], s: [0.36, h * 0.74, (d / nz) * 0.62] });
        domes.push({ p: [x, y + h * 0.8, z], s: [0.3, 0.3, (d / nz) * 0.36] });
      }
    }
    y += h + 0.2;
    topW = w;
  }
  g.add(instanced(unitBox, M.stoneDark, niches));
  g.add(instanced(unitSphere, M.stone, domes));
  g.add(instanced(unitBox, M.dark, recesses));

  // Barrel roof with a row of kalashas
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, topW + 0.5, 20), M.stone);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0, y + 0.35, 0);
  g.add(barrel);
  for (const side of [-1, 1]) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.2, 20), M.gold);
    disc.rotation.z = Math.PI / 2;
    disc.position.set(side * (topW / 2 + 0.3), y + 0.4, 0);
    g.add(disc);
  }
  const gold: Instance[] = [];
  const coneGeo = new THREE.ConeGeometry(0.16, 0.8, 8);
  for (let k = 0; k < 7; k++) {
    const x = lerp(-topW / 2 + 0.3, topW / 2 - 0.3, k / 6);
    gold.push({ p: [x, y + 2.05, 0], s: [0.24, 0.24, 0.24] });
    const cone = new THREE.Mesh(coneGeo, M.gold);
    cone.position.set(x, y + 2.6, 0);
    g.add(cone);
  }

  // Side mandapas
  for (const side of [-1, 1]) {
    const x = side * 17;
    box(9, 3.6, 7, M.red, x, 1.8, -1);
    box(9.7, 0.4, 7.7, M.cream, x, 3.8, -1);
    box(8.4, 0.5, 6.4, M.stone, x, 4.25, -1);
    const dome = new THREE.Mesh(unitSphere, M.stone);
    dome.scale.set(2, 1.6, 2);
    dome.position.set(x, 4.9, -1);
    g.add(dome);
    gold.push({ p: [x, 6.7, -1], s: [0.3, 0.42, 0.3] });
    for (let k = 0; k < 4; k++) box(0.45, 3.6, 0.45, M.cream, x - 3.6 + k * 2.4, 1.8, 2.75);
    // Flag staff and lamp pillar flanking the approach
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 13, 10), M.gold);
    pole.position.set(side * 6.5, 6.5, 14);
    g.add(pole);
    box(1.3, 1, 1.3, M.granite, side * 6.5, 0.5, 14);
    gold.push({ p: [side * 6.5, 13.3, 14], s: [0.45, 0.6, 0.45] });
  }
  g.add(instanced(unitSphere, M.gold, gold));

  // Compound walls
  const wall = (w: number, d: number, x: number, z: number) => {
    box(w, 3, d, M.cream, x, 1.5, z);
    box(w + 0.25, 0.45, d + 0.25, M.red, x, 3.1, z);
  };
  wall(72, 1, 0, -18);
  wall(1, 50, -36, 6.5);
  wall(1, 50, 36, 6.5);
  wall(28, 1, -22, 31.5);
  wall(28, 1, 22, 31.5);

  // Trees and far hills, softened by the mist
  const trees: Instance[] = [];
  const treeCount = light ? 70 : 150;
  for (let i = 0; i < treeCount; i++) {
    const a = rand() * Math.PI * 2;
    const r = 48 + rand() * 230;
    const s = 3 + rand() * 5;
    trees.push({ p: [Math.cos(a) * r, s * 0.8, Math.sin(a) * r - 10], s: [s, s * (0.9 + rand() * 0.5), s] });
  }
  g.add(instanced(new THREE.IcosahedronGeometry(1, 1), M.tree, trees));
  const hills: Instance[] = [];
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    hills.push({ p: [Math.cos(a) * 420, 0, Math.sin(a) * 420], s: [110 + rand() * 60, 30 + rand() * 30, 80] });
  }
  g.add(instanced(unitSphere, M.hill, hills));

  // Sky, sun and mist
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(650, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  g.add(sky);
  const warmGlow = glowTexture("rgba(255,236,190,1)", "rgba(255,210,150,0)");
  const sun = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: warmGlow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
  );
  sun.position.set(-170, 70, -420);
  sun.scale.setScalar(330);
  g.add(sun);
  const mistTex = glowTexture("rgba(255,244,226,1)", "rgba(255,244,226,0)");
  const mist: THREE.Sprite[] = [];
  for (let i = 0; i < (light ? 6 : 12); i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: mistTex, opacity: 0.16 + rand() * 0.14, depthWrite: false, fog: false }),
    );
    s.position.set((rand() - 0.5) * 160, 3 + rand() * 12, (rand() - 0.5) * 120 + 10);
    s.scale.set(60 + rand() * 50, 16 + rand() * 12, 1);
    mist.push(s);
    g.add(s);
  }

  // Birds circling the tower
  const wing = new THREE.BufferGeometry();
  wing.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([0, 0, -0.22, 0, 0, 0.22, -1.1, 0.12, 0.1, 0, 0, -0.22, 0, 0, 0.22, 1.1, 0.12, 0.1], 3),
  );
  const BIRDS = 16;
  const birds = new THREE.InstancedMesh(
    wing,
    new THREE.MeshBasicMaterial({ color: "#3b2a22", side: THREE.DoubleSide }),
    BIRDS,
  );
  birds.frustumCulled = false;
  g.add(birds);
  const birdSeed = Array.from({ length: BIRDS }, () => ({
    r: 22 + rand() * 40,
    h: 24 + rand() * 18,
    a: rand() * 6.28,
    v: 0.12 + rand() * 0.1,
    f: 5 + rand() * 4,
  }));

  // Falling petals
  const PETALS = light ? 120 : 280;
  const petalPos = new Float32Array(PETALS * 3);
  for (let i = 0; i < PETALS; i++) {
    petalPos[i * 3] = (rand() - 0.5) * 70;
    petalPos[i * 3 + 1] = rand() * 40;
    petalPos[i * 3 + 2] = (rand() - 0.2) * 60;
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
  const petals = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({
      size: 0.55,
      map: glowTexture("rgba(255,214,200,1)", "rgba(255,190,170,0)"),
      transparent: true,
      depthWrite: false,
      opacity: 0.95,
    }),
  );
  petals.frustumCulled = false;
  g.add(petals);

  // Light: a warm low sun from the front-left and soft sky fill
  g.add(new THREE.HemisphereLight("#fff0d6", "#9a7550", 1.25));
  const key = new THREE.DirectionalLight("#ffd9a6", 2.6);
  key.position.set(-50, 45, 70);
  g.add(key);
  const rim = new THREE.DirectionalLight("#ffe7c4", 0.9);
  rim.position.set(60, 30, -40);
  g.add(rim);

  const m4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  const euler = new THREE.Euler();
  const update = (t: number, dt: number) => {
    birdSeed.forEach((b, i) => {
      const a = b.a + t * b.v;
      pos.set(Math.cos(a) * b.r, b.h + Math.sin(t * 0.7 + i) * 1.5, Math.sin(a) * b.r);
      euler.set(0, -a, Math.sin(t * 0.5 + i) * 0.2);
      quat.setFromEuler(euler);
      scl.set(0.55 + 0.45 * Math.abs(Math.sin(t * b.f + i)), 1, 1).multiplyScalar(1.1);
      m4.compose(pos, quat, scl);
      birds.setMatrixAt(i, m4);
    });
    birds.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < PETALS; i++) {
      const iy = i * 3 + 1;
      petalPos[iy] = (petalPos[iy] ?? 0) - dt * (1.2 + (i % 5) * 0.25);
      petalPos[i * 3] = (petalPos[i * 3] ?? 0) + Math.sin(t * 0.8 + i) * dt * 0.6;
      if ((petalPos[iy] ?? 0) < 0) petalPos[iy] = 40;
    }
    petalGeo.attributes["position"]!.needsUpdate = true;
    mist.forEach((s, i) => {
      s.position.x += dt * (0.5 + (i % 3) * 0.3);
      if (s.position.x > 90) s.position.x = -90;
    });
  };
  return { group: g, update };
}

export const TEMPLE_FOG = new THREE.Fog("#f2d6b3", 70, 520);

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** The drone's flight: wide aerial, approach, descend, sweep around, then in through the door. */
export const DRONE_PATH = new THREE.CatmullRomCurve3(
  [v(-80, 78, 165), v(-36, 52, 104), v(18, 34, 66), v(38, 23, 34), v(25, 15, 36), v(9, 8.5, 28), v(0, 4.4, 15), v(0, 3, 6.4)],
  false,
  "catmullrom",
  0.5,
);
/** The quieter push-in used for the "where it began" scene. */
export const VENUE_PATH = new THREE.CatmullRomCurve3(
  [v(-20, 11, 50), v(-9, 7, 38), v(0, 5, 27), v(0, 4.2, 19)],
  false,
  "catmullrom",
  0.5,
);

export function Temple({ visible, light }: { visible: boolean; light: boolean }) {
  const built = useMemo(() => buildTemple(light), [light]);
  useFrame((state, delta) => {
    if (!visible) return;
    built.update(state.clock.elapsedTime, Math.min(delta, 0.05));
  });
  return <primitive object={built.group} visible={visible} />;
}

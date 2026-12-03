import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { stage } from "./stage";
import { glowTexture } from "./textures";

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -1.1);
  s.bezierCurveTo(-0.55, -0.65, -1.25, -0.05, -1.25, 0.5);
  s.bezierCurveTo(-1.25, 0.95, -0.9, 1.25, -0.55, 1.25);
  s.bezierCurveTo(-0.25, 1.25, -0.05, 1.05, 0, 0.8);
  s.bezierCurveTo(0.05, 1.05, 0.25, 1.25, 0.55, 1.25);
  s.bezierCurveTo(0.9, 1.25, 1.25, 0.95, 1.25, 0.5);
  s.bezierCurveTo(1.25, -0.05, 0.55, -0.65, 0, -1.1);
  return s;
}

const PARTICLES = 220;

export function Hearts({ visible, light }: { visible: boolean; light: boolean }) {
  const size = useThree((s) => s.size);
  const root = useRef<THREE.Group>(null);
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Sprite>(null);
  const rings = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const shape = heartShape();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.42,
      bevelSize: 0.3,
      bevelSegments: light ? 6 : 12,
      curveSegments: light ? 14 : 28,
    });
    geo.center();
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#a50d24",
      roughness: 0.1,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      emissive: "#3d0008",
      emissiveIntensity: 0.55,
      envMapIntensity: 1.6,
    });
    const gold = new THREE.MeshStandardMaterial({ color: "#f3c462", roughness: 0.22, metalness: 1, envMapIntensity: 1.5 });
    // A gold inlay that traces the heart on its front and back faces.
    const pts = shape.getPoints(60).map((p) => new THREE.Vector3(p.x * 0.78, p.y * 0.78 - 0.04, 0));
    const inlay = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.028, 6, true);
    const count = light ? 110 : PARTICLES;
    const positions = new Float32Array(count * 3);
    const seeds = Array.from({ length: count }, () => ({
      r: 1.9 + Math.random() * 2.6,
      a: Math.random() * Math.PI * 2,
      v: (0.15 + Math.random() * 0.5) * (Math.random() > 0.5 ? 1 : -1),
      y: (Math.random() - 0.5) * 3.4,
      tilt: (Math.random() - 0.5) * 0.9,
    }));
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.11,
      map: glowTexture("rgba(255,226,150,1)", "rgba(255,200,90,0)"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glowMat = new THREE.SpriteMaterial({
      map: glowTexture("rgba(255,236,190,1)", "rgba(255,190,90,0)"),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      transparent: true,
      opacity: 0,
    });
    return { geo, glass, gold, inlay, positions, seeds, pGeo, pMat, glowMat };
  }, [light]);

  useFrame((state) => {
    const g = root.current;
    if (!g || !a.current || !b.current) return;
    g.visible = visible;
    if (!visible) return;
    const t = state.clock.elapsedTime;
    const halfH = Math.tan((40 * Math.PI) / 360) * 8;
    const halfW = halfH * (size.width / size.height);
    const fit = Math.min(1, Math.max(0.42, halfW / 3.6));
    g.position.set(stage.heartX * halfW, stage.heartY * halfH + Math.sin(t * 0.9) * 0.12, 0);
    g.scale.setScalar(fit * stage.heartScale);

    // Two beats close together, then a rest: a heartbeat rather than a sine wave.
    const beat = (t * 1.1) % 1;
    const pulse = 1 + 0.045 * (Math.exp(-((beat - 0.1) ** 2) * 220) + 0.7 * Math.exp(-((beat - 0.3) ** 2) * 220));
    const m = stage.merge;
    const sep = (1 - m) * 2.5;
    a.current.position.x = -sep;
    b.current.position.x = sep;
    a.current.rotation.y = Math.sin(t * 0.5) * 0.45 + (1 - m) * 0.5 + stage.px * 0.3;
    b.current.rotation.y = Math.sin(t * 0.5 + 1) * 0.45 - (1 - m) * 0.5 + stage.px * 0.3;
    a.current.rotation.x = stage.py * -0.15;
    a.current.scale.setScalar(pulse * (0.82 + 0.18 * m));
    b.current.scale.setScalar(pulse * 0.82 * (1 - Math.max(0, (m - 0.85) / 0.15)));
    b.current.visible = m < 0.995;
    if (glow.current) {
      assets.glowMat.opacity = stage.glow;
      glow.current.scale.setScalar(3 + stage.glow * 7);
    }
    if (rings.current) {
      rings.current.rotation.y = t * 0.35;
      rings.current.rotation.x = Math.sin(t * 0.2) * 0.3;
      rings.current.scale.setScalar(0.6 + 0.4 * m);
    }
    assets.seeds.forEach((s, i) => {
      const ang = s.a + t * s.v;
      assets.positions[i * 3] = Math.cos(ang) * s.r;
      assets.positions[i * 3 + 1] = s.y + Math.sin(ang * 2 + i) * 0.3 + Math.sin(ang) * s.r * s.tilt * 0.3;
      assets.positions[i * 3 + 2] = Math.sin(ang) * s.r;
    });
    assets.pGeo.attributes["position"]!.needsUpdate = true;
  });

  const heart = (
    <>
      <mesh geometry={assets.geo} material={assets.glass} />
      <mesh geometry={assets.inlay} material={assets.gold} position={[0, 0, 0.62]} />
      <mesh geometry={assets.inlay} material={assets.gold} position={[0, 0, -0.62]} />
    </>
  );

  return (
    <group ref={root} visible={false}>
      <group ref={a}>{heart}</group>
      <group ref={b}>{heart}</group>
      <sprite ref={glow} material={assets.glowMat} renderOrder={5} />
      <group ref={rings}>
        <mesh material={assets.gold} rotation={[Math.PI / 2.3, 0, 0]}>
          <torusGeometry args={[2.25, 0.016, 8, 120]} />
        </mesh>
        <mesh material={assets.gold} rotation={[Math.PI / 1.7, 0.5, 0]}>
          <torusGeometry args={[2.6, 0.012, 8, 120]} />
        </mesh>
      </group>
      <points geometry={assets.pGeo} material={assets.pMat} frustumCulled={false} />
      <ambientLight intensity={0.5} color="#ffd9c0" />
      <directionalLight position={[4, 6, 6]} intensity={2.4} color="#fff1dc" />
      <pointLight position={[-5, -2, 4]} intensity={30} color="#ffb070" />
    </group>
  );
}

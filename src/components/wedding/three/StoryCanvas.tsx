import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useSyncExternalStore, type RefObject } from "react";
import * as THREE from "three";

import { isLowPower } from "../util";
import { Hearts } from "./Hearts";
import { getMode, stage, subscribeMode, type Mode } from "./stage";
import { DRONE_PATH, Temple, TEMPLE_FOG, VENUE_PATH } from "./Temple";

const smooth = (t: number) => t * t * (3 - 2 * t);

function Rig({ mode, wrap }: { mode: Mode; wrap: RefObject<HTMLDivElement | null> }) {
  const { camera, scene, size } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const drawn = useRef(0);

  useFrame((state) => {
    const cam = camera as THREE.PerspectiveCamera;
    const t = state.clock.elapsedTime;
    const portrait = size.width < size.height;
    let fov = 40;
    if (mode === "temple") {
      scene.fog = TEMPLE_FOG;
      const p = Math.min(0.999, Math.max(0, stage.templeT));
      if (stage.templeVariant === 0) {
        DRONE_PATH.getPoint(p, pos);
        const intro = stage.templeIntro;
        pos.x -= intro * 30;
        pos.y += intro * 26;
        pos.z += intro * 60;
        look.set(0, 17 - 14 * smooth(p), 0);
      } else {
        VENUE_PATH.getPoint(p, pos);
        look.set(0, 10 + 3 * p, 0);
      }
      // A little drift so the camera feels flown, not rail-mounted.
      pos.x += Math.sin(t * 0.45) * 0.5;
      pos.y += Math.sin(t * 0.6 + 1) * 0.3;
      fov = portrait ? 68 : 50;
    } else {
      scene.fog = null;
      pos.set(Math.sin(t * 0.22) * 0.9 + stage.px * 0.5, 0.25 + stage.py * 0.3, 8);
      look.set(0, 0, 0);
    }
    cam.position.copy(pos);
    cam.lookAt(look);
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const el = wrap.current;
    if (el) {
      el.style.opacity = String(stage.opacity);
      if (drawn.current < 3 && ++drawn.current === 3) el.dataset["sceneReady"] = "true";
    }
  });
  return null;
}

export default function StoryCanvas() {
  const mode = useSyncExternalStore(subscribeMode, getMode);
  const wrap = useRef<HTMLDivElement>(null);
  const light = useMemo(() => isLowPower(), []);

  useEffect(() => {
    if (mode === "none" && wrap.current) wrap.current.style.opacity = "0";
  }, [mode]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      stage.px = (e.clientX / window.innerWidth) * 2 - 1;
      stage.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div ref={wrap} className="pointer-events-none fixed inset-0 z-0" style={{ opacity: 0 }} aria-hidden="true">
      <Canvas
        dpr={light ? 1 : [1, 1.5]}
        frameloop={mode === "none" ? "never" : "always"}
        gl={{ alpha: true, antialias: !light, powerPreference: "high-performance" }}
        camera={{ fov: 50, near: 0.1, far: 1500, position: [0, 0, 8] }}
      >
        <Rig mode={mode} wrap={wrap} />
        <Environment resolution={64}>
          <Lightformer intensity={3} color="#fff2dc" position={[0, 5, 2]} scale={[10, 10, 1]} rotation-x={-Math.PI / 2} />
          <Lightformer intensity={2} color="#ffd9a0" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} />
          <Lightformer intensity={1.6} color="#ff9a7a" position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} />
          <Lightformer intensity={1.2} color="#ffe9c9" position={[0, 0, 8]} scale={[6, 6, 1]} />
        </Environment>
        <Temple visible={mode === "temple"} light={light} />
        <Hearts visible={mode === "hearts"} light={light} />
      </Canvas>
    </div>
  );
}

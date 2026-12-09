"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MeshBasicNodeMaterial, PCFShadowMap, WebGPURenderer } from "three/webgpu";
import { color, float, sin, smoothstep, uniform, uv, vec2 } from "three/tsl";
import styles from "./hero.module.css";

function createSurface() {
  const shift = uniform(vec2(0, 0));
  const position = uv().sub(vec2(0.5, 0.5)).sub(shift.mul(0.028));
  const waveA = sin(position.x.mul(23).add(position.y.mul(12)).add(sin(position.y.mul(12)).mul(1.5)));
  const waveB = sin(position.y.mul(27).sub(position.x.mul(14)).add(sin(position.x.mul(16)).mul(1.1)));
  const crest = smoothstep(0.61, 1, waveA.mul(waveB));
  const fade = float(1).sub(smoothstep(0.22, 0.64, position.length()));
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.colorNode = color("#e2f4c4");
  material.opacityNode = crest.mul(fade).mul(0.055);
  return { material, shift };
}

function Caustics({ active, pond }: { active: boolean; pond: HTMLCanvasElement }) {
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);
  const { width, height } = useThree((state) => state.viewport);
  const [{ material, shift }] = useState(createSurface);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    if (!active) return;
    const canvas = gl.domElement;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      shift.value.set((event.clientX - bounds.left) / bounds.width - 0.5, 0.5 - (event.clientY - bounds.top) / bounds.height);
      invalidate();
    };
    const reset = () => {
      shift.value.set(0, 0);
      invalidate();
    };
    pond.addEventListener("pointermove", move, { passive: true });
    pond.addEventListener("pointerleave", reset);
    invalidate();
    return () => {
      pond.removeEventListener("pointermove", move);
      pond.removeEventListener("pointerleave", reset);
    };
  }, [active, gl, invalidate, pond, shift]);

  return <mesh material={material} scale={[width, height, 1]}><planeGeometry args={[1, 1]} /></mesh>;
}

export default function PondLight({ active, pond }: { active: boolean; pond: HTMLCanvasElement }) {
  const [backend, setBackend] = useState("initializing");
  const [failed, setFailed] = useState(false);
  const cleanup = useRef<(() => void) | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cleanup.current?.();
    };
  }, []);

  if (failed) return null;
  return (
    <div className={styles.light} aria-hidden="true" data-renderer={backend}>
      <Canvas orthographic camera={{ position: [0, 0, 4], zoom: 150 }}
        shadows={{ enabled: false, type: PCFShadowMap }}
        frameloop={active ? "demand" : "never"} dpr={1}
        gl={async (options) => {
          const renderer = new WebGPURenderer({ canvas: options.canvas as HTMLCanvasElement, alpha: true, antialias: false });
          try {
            await renderer.init();
            if (!mounted.current) {
              renderer.dispose();
              return renderer;
            }
            renderer.setClearColor(0x000000, 0);
            const rendererBackend = renderer.backend as typeof renderer.backend & {
              isWebGPUBackend?: boolean;
              device?: GPUDevice;
            };
            setBackend(rendererBackend.isWebGPUBackend ? "webgpu" : "webgl2");
            let live = true;
            const lose = () => {
              if (live && mounted.current) setFailed(true);
            };
            const canvas = renderer.domElement;
            canvas.addEventListener("webglcontextlost", lose);
            void rendererBackend.device?.lost.then(lose);
            cleanup.current = () => {
              live = false;
              canvas.removeEventListener("webglcontextlost", lose);
            };
            return renderer;
          } catch (error) {
            renderer.dispose();
            throw error;
          }
        }}>
        <Caustics active={active} pond={pond} />
      </Canvas>
    </div>
  );
}

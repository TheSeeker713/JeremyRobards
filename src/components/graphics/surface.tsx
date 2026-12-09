"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MeshBasicNodeMaterial, PCFShadowMap, WebGPURenderer } from "three/webgpu";
import { color, float, mix, sin, smoothstep, uniform, uv, vec2 } from "three/tsl";
import styles from "./hero.module.css";

function createSurface() {
  const shift = uniform(vec2(0, 0));
  const position = uv().sub(vec2(0.5, 0.5)).sub(shift.mul(0.035));
  const curve = position.x.mul(5.6).add(position.y.mul(3.2)).add(sin(position.y.mul(6.0)).mul(0.9));
  const lines = sin(curve.mul(4.1)).mul(0.5).add(0.5);
  const radius = position.length();
  const sheen = float(1).sub(smoothstep(0.23, 0.51, radius.add(lines.mul(0.065))));
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.colorNode = mix(color("#5b6e79"), color("#dfeef6"), lines.mul(0.42).add(float(0.3)));
  material.opacityNode = sheen.mul(lines.mul(0.25).add(0.18));
  return { material, shift };
}

function Relief({ active }: { active: boolean }) {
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
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", reset);
    invalidate();
    return () => {
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
    };
  }, [active, gl, invalidate, shift]);

  return <mesh material={material} scale={[width, height, 1]}><planeGeometry args={[1, 1]} /></mesh>;
}

export default function Surface({ active }: { active: boolean }) {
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
    <div className={styles.canvas} data-renderer={backend}>
      <Canvas orthographic camera={{ position: [0, 0, 4], zoom: 150 }}
        shadows={{ enabled: false, type: PCFShadowMap }}
        frameloop={active ? "demand" : "never"} dpr={[1, 1.5]}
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
        <Relief active={active} />
      </Canvas>
    </div>
  );
}

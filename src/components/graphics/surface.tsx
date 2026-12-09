"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { createPondPainter } from "./pond-painter";
import { PondSimulation } from "./pond-simulation";
import styles from "./hero.module.css";

const PondLight = dynamic(() => import("./pond-light"), { ssr: false });

class LightBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function loadImage(name: string) {
  const image = new Image();
  image.src = "/media/pond/" + name + ".webp";
  return image.decode().then(() => image);
}

export default function Surface({ active, enabled }: { active: boolean; enabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState<HTMLCanvasElement | null>(null);
  const activity = useRef({ active: false, resume: () => {} });

  useEffect(() => {
    activity.current.active = active;
    if (active) activity.current.resume();
  }, [active]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const controls = activity.current;
    const pond = new PondSimulation();
    let cleanUp: (() => void) | undefined;
    let cancelled = false;

    void Promise.all(["bed", "kohaku", "ogon", "showa"].map(loadImage)).then(([bed, ...koi]) => {
      if (cancelled) return;
      const painter = createPondPainter(canvas, { bed, koi }, pond);
      if (!painter) return;

      let frame = 0;
      let previousFrame = 0;
      let previousRipple: { time: number; x: number; y: number } | undefined;

      function localPoint(event: MouseEvent) {
        const bounds = canvas!.getBoundingClientRect();
        const unit = Math.min(bounds.width, bounds.height) || 1;
        return { x: (event.clientX - bounds.left - bounds.width / 2) / unit, y: (event.clientY - bounds.top - bounds.height / 2) / unit };
      }

      function followPointer(event: PointerEvent) {
        if (!controls.active || (event.pointerType === "touch" && !event.buttons)) return;
        const { x, y } = localPoint(event);
        const time = performance.now();
        if (!previousRipple || (time - previousRipple.time > 58 && Math.hypot(previousRipple.x - x, previousRipple.y - y) > 0.027)) {
          pond.ripple({ x, y });
          previousRipple = { time, x, y };
        }
      }

      const resetPointer = () => { previousRipple = undefined; };
      const click = (event: MouseEvent) => {
        if (controls.active) pond.splash(event.detail === 0 ? { x: 0, y: 0 } : localPoint(event));
      };
      const key = (event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (controls.active && !event.repeat) pond.splash({ x: 0, y: 0 });
      };

      const paintFrame = (now: number) => {
        frame = 0;
        if (!controls.active) {
          previousFrame = 0;
          return;
        }
        const elapsed = previousFrame ? now - previousFrame : 34;
        if (elapsed >= 30) {
          pond.advance(elapsed / 1000);
          painter.paint();
          previousFrame = now;
        }
        frame = requestAnimationFrame(paintFrame);
      };

      const observer = new ResizeObserver(([entry]) => {
        painter.resize(entry.contentRect.width, entry.contentRect.height);
        painter.paint();
        setReady(canvas);
      });

      observer.observe(canvas);
      canvas.addEventListener("pointermove", followPointer, { passive: true });
      canvas.addEventListener("pointerleave", resetPointer);
      canvas.addEventListener("click", click);
      canvas.addEventListener("keydown", key);
      controls.resume = () => {
        if (!frame) frame = requestAnimationFrame(paintFrame);
      };
      if (controls.active) controls.resume();

      cleanUp = () => {
        controls.resume = () => {};
        cancelAnimationFrame(frame);
        observer.disconnect();
        canvas.removeEventListener("pointermove", followPointer);
        canvas.removeEventListener("pointerleave", resetPointer);
        canvas.removeEventListener("click", click);
        canvas.removeEventListener("keydown", key);
      };
    }).catch(() => {
      // The static pond remains visible if the canvas or an image fails to load.
    });

    return () => {
      cancelled = true;
      cleanUp?.();
    };
  }, []);

  return (
    <>
      <canvas className={styles.canvas} ref={ref} role="button" tabIndex={ready && enabled ? 0 : -1}
        data-pond-ready={ready ? "true" : undefined}
        data-pond-enabled={enabled ? "true" : undefined}
        aria-hidden={ready && enabled ? undefined : true}
        aria-label="Interactive koi pond. Click, tap, or press Enter or Space to make a splash." />
      {ready && "gpu" in navigator && <LightBoundary><PondLight active={active} pond={ready} /></LightBoundary>}
    </>
  );
}

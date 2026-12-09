"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import styles from "./hero.module.css";
import { MotionToggle, useMotionAllowed } from "../preferences";

const Surface = dynamic(() => import("./surface"), { ssr: false });

class GraphicsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroGraphics() {
  const allowed = useMotionAllowed();
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const target = frame.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(target);
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const active = allowed && visible && pageVisible;
  const [activated, setActivated] = useState(false);
  useEffect(() => {
    if (!active) return;
    const schedule = window.requestIdleCallback;
    if (typeof schedule === "function") {
      const id = schedule(() => setActivated(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setActivated(true), 250);
    return () => window.clearTimeout(id);
  }, [active]);

  return (
    <div className={styles.art}>
      <div className={styles.visual} aria-hidden="true" ref={frame}>
        <div className={styles.image} />
        {activated && allowed && <GraphicsBoundary><Surface active={active} /></GraphicsBoundary>}
      </div>
      <MotionToggle />
    </div>
  );
}

"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import styles from "./hero.module.css";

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

  const active = visible && pageVisible;
  const [activated, setActivated] = useState(false);
  useEffect(() => {
    if (!active) return;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setActivated(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setActivated(true), 250);
    return () => window.clearTimeout(id);
  }, [active]);

  return (
    <div className={styles.art}>
      <div className={styles.visual} ref={frame}>
        {activated && <GraphicsBoundary><Surface active={active} /></GraphicsBoundary>}
      </div>
    </div>
  );
}

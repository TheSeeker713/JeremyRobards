"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Video } from "@/content/videos";

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function VideoCard({ video }: { video: Video }) {
  const [opened, setOpened] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);

  const isYouTube = video.source === "youtube";
  const isPortrait = video.orientation === "portrait";
  const watch =
    video.url ??
    ("https://www.youtube.com/watch?v=" + video.id + (video.start ? "&t=" + video.start + "s" : ""));
  const embed =
    "https://www.youtube-nocookie.com/embed/" +
    video.id +
    "?autoplay=1" +
    (video.start ? "&start=" + video.start : "");

  useEffect(() => {
    if (opened) player.current?.focus();
  }, [opened]);

  useEffect(() => {
    if (opened || reducedMotion) return;
    const videoEl = previewRef.current;
    const frameEl = frameRef.current;
    if (!videoEl || !frameEl) return;

    let inView = false;

    const syncPlayback = () => {
      if (inView && document.visibilityState === "visible") {
        void videoEl.play().catch(() => {
          // Autoplay may be blocked by browser policy; poster remains visible.
        });
      } else {
        videoEl.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { rootMargin: "120px 0px", threshold: 0.1 }
    );
    observer.observe(frameEl);

    const onVisibilityChange = () => syncPlayback();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      videoEl.pause();
    };
  }, [opened, reducedMotion]);

  const mediaVisual = reducedMotion ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={video.poster}
      alt=""
      width={isPortrait ? 480 : 1280}
      height={isPortrait ? 854 : 720}
      loading="lazy"
    />
  ) : (
    <video
      ref={previewRef}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      poster={video.poster}
      aria-hidden="true"
    >
      <source src={video.preview} type="video/webm; codecs=vp9" />
    </video>
  );

  return (
    <article className={isPortrait ? "video-card video-card-portrait" : "video-card"}>
      <div className="video-frame" ref={frameRef}>
        {isYouTube ? (
          opened ? (
            <iframe
              ref={player}
              src={embed}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setOpened(true)}
              aria-label={"Play " + video.title}
            >
              {/* Local .webm previews and .webp posters keep the first visit free of YouTube requests. */}
              {mediaVisual}
              <span aria-hidden="true">▶</span>
            </button>
          )
        ) : (
          <a
            href={watch}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"Watch " + video.title + " on Contra"}
          >
            {mediaVisual}
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
      <div className="video-copy">
        <h2>{video.title}</h2>
        <p>{video.credit}</p>
        <a className="text-link" href={watch} target="_blank" rel="noopener noreferrer">
          {isYouTube ? "Watch on YouTube" : "Watch on Contra"} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

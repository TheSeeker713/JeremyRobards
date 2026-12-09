"use client";

import { useEffect, useRef, useState } from "react";
import type { Video } from "@/content/videos";

export function VideoCard({ video }: { video: Video }) {
  const [opened, setOpened] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);
  const watch = "https://www.youtube.com/watch?v=" + video.id + (video.start ? "&t=" + video.start + "s" : "");
  const embed = "https://www.youtube-nocookie.com/embed/" + video.id + "?autoplay=1" + (video.start ? "&start=" + video.start : "");
  useEffect(() => {
    if (opened) player.current?.focus();
  }, [opened]);
  return (
    <article className="video-card">
      <div className="video-frame">
        {opened
          ? <iframe ref={player} src={embed} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          : <button type="button" onClick={() => setOpened(true)} aria-label={"Play " + video.title}>{/* Local posters keep the first visit free of YouTube requests. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={"/media/reel-" + video.id + ".webp"} alt="" width={480} height={270} loading="lazy" />
            <span aria-hidden="true">▶</span></button>}
      </div>
      <div className="video-copy">
        <h2>{video.title}</h2>
        <p>Directed, filmed, and edited by Jeremy Robards</p>
        <a className="text-link" href={watch}>Watch on YouTube <span aria-hidden="true">↗</span></a>
      </div>
    </article>
  );
}

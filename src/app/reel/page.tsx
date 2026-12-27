import type { Metadata } from "next";
import { VideoCard } from "@/components/video-card";
import { videos } from "@/content/videos";

export const metadata: Metadata = { title: "Reel", alternates: { canonical: "/reel/" } };

export default function Reel() {
  const landscapeVideos = videos.filter((video) => video.orientation === "landscape");
  const portraitVideos = videos.filter((video) => video.orientation === "portrait");

  return (
    <main id="main" className="shell section">
      <div className="page-intro">
        <h1>Reel</h1>
        <p>
          Thirteen projects spanning music videos, aerial cinematography, commercial spots,
          brand films, and experimental shorts.
        </p>
      </div>
      <div className="video-grid">
        {landscapeVideos.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
      {portraitVideos.length > 0 && (
        <section className="reel-shorts" aria-labelledby="reel-shorts-heading">
          <h2 id="reel-shorts-heading" className="reel-section-heading">
            Shorts &amp; Vertical
          </h2>
          <div className="video-grid-portrait">
            {portraitVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

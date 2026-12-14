import type { Metadata } from "next";
import { VideoCard } from "@/components/video-card";
import { videos } from "@/content/videos";

export const metadata: Metadata = { title: "Reel", alternates: { canonical: "/reel/" } };

export default function Reel() {
  return (
    <main id="main" className="shell section">
      <div className="page-intro"><h1>Reel</h1><p>Five projects from my video production work, from music videos to aerial cinematography.</p></div>
      <div className="video-grid">{videos.map((video) => <VideoCard key={video.id} video={video} />)}</div>
    </main>
  );
}

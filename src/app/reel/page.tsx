import type { Metadata } from "next";
import { VideoCard } from "@/components/video-card";
import { videos } from "@/content/videos";

export const metadata: Metadata = { title: "Reel", alternates: { canonical: "/reel/" } };

export default function Reel() {
  return (
    <main id="main" className="shell section">
      <div className="page-intro"><h1>Reel</h1><p>Five samples I directed, filmed, and edited, from music videos to aerial work.</p></div>
      <div className="video-grid">{videos.map((video) => <VideoCard key={video.id} video={video} />)}</div>
    </main>
  );
}

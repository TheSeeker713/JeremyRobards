import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/work/", "/reel/", "/about/", "/resume/", "/mpd/", "/aidev/", "/iis/", "/writing/",
    ...projects.map((project) => "/work/" + project.slug + "/"),
  ].map((path) => ({ url: site.url + path }));
}

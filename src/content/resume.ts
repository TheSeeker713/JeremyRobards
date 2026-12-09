import { z } from "zod";
import source from "./resume.json";

const entry = z.object({
  title: z.string(),
  detail: z.string(),
  points: z.array(z.string().min(1)).min(1),
  link: z.object({ label: z.string().min(1), href: z.url({ protocol: /^https$/ }) }).optional(),
});

export const resume = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  email: z.email(),
  links: z.record(z.string(), z.url({ protocol: /^https$/ })),
  sections: z.array(z.object({ title: z.string().min(1), items: z.array(entry).min(1) })).min(1),
}).parse(source);

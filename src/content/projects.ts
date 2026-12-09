import { z } from "zod";

const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  label: z.string().min(1),
  categories: z.array(z.enum(["web", "ai", "games", "film"])).min(1),
  intro: z.string().min(1),
  role: z.string().min(1),
  status: z.string().min(1),
  stack: z.array(z.string()),
  art: z.enum(["studio", "horror", "transmission", "game", "interface", "film", "tools"]),
  image: z.object({ file: z.string(), alt: z.string(), width: z.number().positive(), height: z.number().positive() }).optional(),
  featured: z.boolean().optional(),
  links: z.array(z.object({ label: z.string(), href: z.url({ protocol: /^https$/ }) })).min(1),
  sections: z.array(z.object({ title: z.string(), text: z.string() })).min(1),
});

export type Project = z.infer<typeof projectSchema>;
const github = (repo: string) => ({ label: "View source on GitHub", href: "https://github.com/TheSeeker713/" + repo });

export const projects = z.array(projectSchema).refine(
  (entries) => new Set(entries.map((entry) => entry.slug)).size === entries.length,
  "Each project needs a unique slug",
).parse([
  {
    slug: "mycelia-interactive", title: "Mycelia Interactive", label: "Studio website", categories: ["web"], featured: true,
    intro: "An interactive home for an indie studio working across games, film, and software.",
    role: "Co-founder and CTO. Technical architecture, responsive front-end development, and interactive motion.",
    status: "Live website", stack: ["Next.js", "React", "TypeScript", "WebGL"], art: "studio",
    image: { file: "mycelia", alt: "Dark filament forms from the Mycelia Interactive visual identity", width: 1280, height: 720 },
    links: [{ label: "Visit the studio", href: "https://www.myceliainteractive.com/" }, github("myceliainteractive")],
    sections: [
      { title: "The brief", text: "Give the studio one home for its game, film, and software projects. The site needed a visual identity that could connect very different kinds of work." },
      { title: "The interface", text: "I built a responsive card interface and a pointer-reactive WebGL background. The site also includes a motion preference, a static fallback, and touch navigation for the cards." },
      { title: "Explore the work", text: "The live site shows the interactive treatment. The source shows how the cards, theme choices, and background fit together." },
    ],
  },
  {
    slug: "liminal-sin", title: "Liminal Sin", label: "Voice-controlled FMV", categories: ["ai", "film"], featured: true,
    intro: "A horror prototype that lets the player speak to change what happens in a live-action scene.",
    role: "Originated the concept, wrote the opening story and pitch, and collaborated with Adrianna Loya on horror beats and video flow.",
    status: "Hackathon prototype", stack: ["Gemini Live", "React", "WebSockets", "Cloud Run"], art: "horror",
    image: { file: "liminal", alt: "Artwork for Liminal Sin", width: 1280, height: 720 },
    links: [{ label: "View the Devpost submission", href: "https://devpost.com/software/liminal-sin" }, github("liminal-sin-gemini")],
    sections: [
      { title: "Story and premise", text: "The opening takes the player from Las Vegas into an underground setting. I shaped that transition and worked with Adrianna on how the interactive horror beats should unfold." },
      { title: "The team prototype", text: "The team combined Gemini Live with WebSockets, a scene sequencer, and HTML video. The team documented work on playback race conditions and connection stability." },
      { title: "Explore the work", text: "The public Devpost submission covers the concept and the team. The GitHub repository documents the prototype and its architecture." },
    ],
  },
  {
    slug: "the-s33k3r-transmission", title: "The S33k3r Transmission", label: "Transmedia experience", categories: ["film", "web"], featured: true,
    intro: "An unfolding story told through cinematic transmissions, character profiles, and a hand-built archive.",
    role: "Site development, cinematic editing, sound design, and story development.",
    status: "Live experience", stack: ["HTML", "CSS", "JavaScript", "Google Flow", "Grok Imagine"], art: "transmission",
    image: { file: "seeker", alt: "Misty amusement park and canal from The S33k3r Transmission", width: 1260, height: 840 },
    links: [{ label: "Explore the character collective", href: "https://www.thes33k3r.com/collective" }, github("thes33k3r")],
    sections: [
      { title: "The story world", text: "I used web pages, audiovisual transmissions, and character profiles to give visitors multiple ways into the same fiction." },
      { title: "The experience", text: "I built a data-driven character directory, a click-to-load film player, and a development archive. The background can be paused and respects reduced-motion preferences." },
      { title: "Production", text: "I edited the cinematic work and developed sound and story. The production used Google Flow and Grok Imagine, with some shots made using Sora 2." },
    ],
  },
  {
    slug: "swashpaws", title: "SWASHPAWS", label: "Browser co-op game", categories: ["games", "web"], featured: true,
    intro: "An isometric pirate adventure for one to four players, built around quick room-code co-op.",
    role: "Concept, game design, writing, showcase art, and audio. Implementation used Codex assistance.",
    status: "Showcase build", stack: ["React", "TypeScript", "React Three Fiber", "Cloudflare Workers"], art: "game",
    image: { file: "swashpaws", alt: "Promotional artwork from the SWASHPAWS pirate adventure", width: 1280, height: 720 },
    links: [{ label: "View the Handshake showcase", href: "https://app.joinhandshake.com/ai-showcase/projects/3701617" }, { label: "Visit the game page", href: "https://swashpaws.com/game" }],
    sections: [
      { title: "The concept", text: "I designed and wrote a small pirate adventure that a group could join with a room code. The showcase emphasizes cooperative play and an isometric view." },
      { title: "Art and sound", text: "I created the art and audio for the showcase build. The browser implementation used Codex assistance." },
      { title: "Explore the work", text: "The Handshake showcase is the public record of the build and my contributions. The game page carries current availability." },
    ],
  },
  {
    slug: "genai-galaxy-animate", title: "GenAI Galaxy Animate", label: "Animation workspace", categories: ["web", "film"],
    intro: "A browser-based raster editor for drawing and sequencing animation frames.",
    role: "Portfolio code sample. The public repository documents the editor and its implementation.",
    status: "Source available", stack: ["React", "TypeScript", "Zustand"], art: "interface", links: [github("Animate.GenaiGalaxy")],
    sections: [{ title: "The workflow", text: "The editor brings together a timeline, layers, onion skinning, keyboard interactions, and undo or redo. The raster workspace can be inspected in the public source." }],
  },
  {
    slug: "waterfall-water", title: "Waterfall Water", label: "Cinematic spec ad", categories: ["film"],
    intro: "A cinematic spec spot for the 2026 Runway Big Ad Contest.",
    role: "Conceived, directed, and produced the spot end to end under Mycelia Interactive.",
    status: "Published production sample", stack: ["Runway", "DaVinci Resolve", "Kling AI"], art: "film",
    links: [{ label: "Watch the spot on Contra", href: "https://contra.com/p/AFoqEoMR-cinematic-ai-spec-ad-for-waterfall-water-in-2026-contest" }],
    sections: [{ title: "Production", text: "I developed the concept, directed the spot, and assembled the final production. The Contra case study includes the completed work." }],
  },
  {
    slug: "maestro-university", title: "Maestro University", label: "Brand film", categories: ["film", "ai"],
    intro: "A short brand film about a character navigating AI worlds.",
    role: "Produced the images, video, and soundtrack while enrolled.",
    status: "Published production sample", stack: ["Morphic Studio", "ElevenLabs", "Suno AI"], art: "film",
    links: [{ label: "Watch the film on Contra", href: "https://contra.com/p/Z7sPMqg2-i-am-excited-to-submit" }],
    sections: [{ title: "Production", text: "I assembled the images, motion, and soundtrack in a single production workflow. The Contra entry documents the resulting brand film." }],
  },
  {
    slug: "photo-deduplication-tool", title: "Photo Deduplication Tool", label: "Desktop utility", categories: ["web"],
    intro: "A desktop utility that uses image hashing and metadata to identify duplicate photos.",
    role: "Portfolio software sample with an inspectable desktop workflow.",
    status: "Source available", stack: ["Python", "PySide6", "SQLite"], art: "tools", links: [github("photo-dedupe")],
    sections: [{ title: "The workflow", text: "The app uses hashes and image metadata to surface likely duplicates for review. The public repository includes the desktop interface and launcher." }],
  },
  {
    slug: "mycelia-interactive-studio", title: "Mycelia Interactive Studio", label: "Writing workspace", categories: ["web", "ai"],
    intro: "A local-first creative writing workspace with optional local model integration.",
    role: "Portfolio software sample. See the public repository for project details.",
    status: "Source available", stack: ["Flutter", "Drift", "SQLite", "Ollama"], art: "tools", links: [github("mycelia_studio")],
    sections: [{ title: "The workflow", text: "The workspace keeps writing data locally in SQLite and supports optional Ollama integration. The repository documents the data layer and its test coverage." }],
  },
  {
    slug: "collegenotes", title: "CollegeNotes{11:11}", label: "Learning app", categories: ["web", "ai"],
    intro: "Local-first tools for reviewing course materials and searching extracted notes.",
    role: "Creator, product designer, and developer.",
    status: "In development", stack: ["Local OCR", "Semantic search"], art: "interface", links: [github("CollegeNotes-11-11")],
    sections: [{ title: "The workflow", text: "The project documents local imports, OCR, versioned correction and approval, export, and local semantic indexing. The work is in development." }],
  },
  {
    slug: "mykaia", title: "MyKAIA", label: "AI companion concept", categories: ["ai", "games"],
    intro: "An AI companion concept for neurodivergent-friendly task support.",
    role: "Co-creator and CTO, focused on AI systems architecture.",
    status: "Preproduction", stack: ["Agent workflows", "Voice", "Model orchestration"], art: "game",
    links: [{ label: "View the Handshake portfolio", href: "https://app.joinhandshake.com/profiles/myceliainteractive" }],
    sections: [{ title: "Current scope", text: "The work centers on planning agent workflows, voice interactions, model orchestration, and a future 3D character pipeline." }],
  },
]);

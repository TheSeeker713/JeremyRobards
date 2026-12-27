const collaborativeCredit =
  "Directed by Adrianna Loya. Filmed by Jeremy Robards and Adrianna Loya. Edited by Jeremy Robards.";
const soloCredit = "Directed, filmed, and edited by Jeremy Robards.";
const myceliaAiCredit =
  "Concept, direction, AI production, and edit by Jeremy Robards (Mycelia Interactive).";
const seekerCredit =
  "Created, directed, and edited by Jeremy Robards (The S33K3R).";

export type VideoOrientation = "landscape" | "portrait";
export type VideoSource = "youtube" | "contra";

export type Video = {
  id: string;
  title: string;
  credit: string;
  start?: number;
  preview: string;
  poster: string;
  orientation: VideoOrientation;
  source: VideoSource;
  url?: string;
};

export const videos: readonly Video[] = [
  {
    id: "HG8b4Mh3lXQ",
    title: "streets",
    start: 9,
    credit: collaborativeCredit,
    preview: "/media/reel-streets.webm",
    poster: "/media/reel-streets.webp",
    orientation: "landscape",
    source: "youtube",
  },
  {
    id: "lwfhgKm0h8k",
    title: 'Koldwun FReeZE "Lighters Up" Official Music Video',
    credit: soloCredit,
    preview: "/media/reel-lighters-up.webm",
    poster: "/media/reel-lighters-up.webp",
    orientation: "landscape",
    source: "youtube",
  },
  {
    id: "gKgI2RI4Yfo",
    title: "TBS13 PROMO VIDEO",
    credit: collaborativeCredit,
    preview: "/media/reel-tbs13-promo.webm",
    poster: "/media/reel-tbs13-promo.webp",
    orientation: "landscape",
    source: "youtube",
  },
  {
    id: "2CU1brhedgc",
    title: "the brownsound 13 I can't breathe 7-12-22",
    credit: collaborativeCredit,
    preview: "/media/reel-i-cant-breathe.webm",
    poster: "/media/reel-i-cant-breathe.webp",
    orientation: "landscape",
    source: "youtube",
  },
  {
    id: "TTPQ4740BB0",
    title: "Arch Rock",
    credit: soloCredit,
    preview: "/media/reel-arch-rock.webm",
    poster: "/media/reel-arch-rock.webp",
    orientation: "landscape",
    source: "youtube",
  },
  {
    id: "JHhQz5x-L3Q",
    title: "SOLACE: The Vampire Who Finally Walked in Daylight",
    credit: myceliaAiCredit,
    preview: "/media/reel-solace.webm",
    poster: "/media/reel-solace.webp",
    orientation: "landscape",
    source: "youtube",
    url: "https://www.youtube.com/watch?v=JHhQz5x-L3Q",
  },
  {
    id: "7l0VdLK8Y5w",
    title: "VERO: A Vampire's Sunset Beach Day",
    credit: myceliaAiCredit,
    preview: "/media/reel-vero.webm",
    poster: "/media/reel-vero.webp",
    orientation: "landscape",
    source: "youtube",
    url: "https://www.youtube.com/watch?v=7l0VdLK8Y5w",
  },
  {
    id: "XOXrFe6sXRA",
    title: "Eureka — Noah's Ark Had ONE Rule",
    credit: myceliaAiCredit,
    preview: "/media/reel-eureka.webm",
    poster: "/media/reel-eureka.webp",
    orientation: "landscape",
    source: "youtube",
    url: "https://www.youtube.com/watch?v=XOXrFe6sXRA",
  },
  {
    id: "iQcHGEg942E",
    title: "Adventures of Lint",
    credit: myceliaAiCredit,
    preview: "/media/reel-adventures-of-lint.webm",
    poster: "/media/reel-adventures-of-lint.webp",
    orientation: "landscape",
    source: "youtube",
    url: "https://www.youtube.com/watch?v=iQcHGEg942E",
  },
  {
    id: "Yg3Kjg1TiQQ",
    title: "Waterfall Water",
    credit: myceliaAiCredit,
    preview: "/media/reel-waterfall-water.webm",
    poster: "/media/reel-waterfall-water.webp",
    orientation: "landscape",
    source: "youtube",
    url: "https://www.youtube.com/watch?v=Yg3Kjg1TiQQ",
  },
  {
    id: "yJN0NaqxzyA",
    title: "THE S33K3R TRANSMISSION",
    credit: seekerCredit,
    preview: "/media/reel-s33k3r-transmission.webm",
    poster: "/media/reel-s33k3r-transmission.webp",
    orientation: "landscape",
    source: "youtube",
    url: "https://www.youtube.com/watch?v=yJN0NaqxzyA",
  },
  {
    id: "maestro-university",
    title: "Maestro University",
    credit: "Brand film produced by Jeremy Robards — images, video, and soundtrack.",
    preview: "/media/reel-maestro-university.webm",
    poster: "/media/reel-maestro-university.webp",
    orientation: "landscape",
    source: "contra",
    url: "https://contra.com/p/Z7sPMqg2-i-am-excited-to-submit",
  },
  {
    id: "GgBJ4c6rQWk",
    title: "Find The Signal (11.11.2025)",
    credit: seekerCredit,
    preview: "/media/reel-find-the-signal.webm",
    poster: "/media/reel-find-the-signal.webp",
    orientation: "portrait",
    source: "youtube",
    url: "https://www.youtube.com/shorts/GgBJ4c6rQWk",
  },
];

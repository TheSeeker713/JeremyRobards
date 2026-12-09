export const disciplines = {
  web: "Web & software",
  ai: "Applied AI",
  games: "Games",
  film: "Film & design",
} as const;

export type Discipline = keyof typeof disciplines;

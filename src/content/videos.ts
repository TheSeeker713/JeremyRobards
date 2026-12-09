export const videos = [
  { id: "HG8b4Mh3lXQ", title: "streets", start: 9 },
  { id: "lwfhgKm0h8k", title: 'Koldwun FReeZE “Lighters Up” Official Music Video' },
  { id: "gKgI2RI4Yfo", title: "TBS13 PROMO VIDEO" },
  { id: "2CU1brhedgc", title: "the brownsound 13 I can't breathe 7-12-22" },
  { id: "TTPQ4740BB0", title: "Arch Rock" },
] as const;

export type Video = { id: string; title: string; start?: number };

const collaborativeCredit = "Directed by Adrianna Loya. Filmed by Jeremy Robards and Adrianna Loya. Edited by Jeremy Robards.";
const soloCredit = "Directed, filmed, and edited by Jeremy Robards";

export type Video = { id: string; title: string; credit: string; start?: number };

export const videos: readonly Video[] = [
  { id: "HG8b4Mh3lXQ", title: "streets", start: 9, credit: collaborativeCredit },
  { id: "lwfhgKm0h8k", title: 'Koldwun FReeZE "Lighters Up" Official Music Video', credit: soloCredit },
  { id: "gKgI2RI4Yfo", title: "TBS13 PROMO VIDEO", credit: collaborativeCredit },
  { id: "2CU1brhedgc", title: "the brownsound 13 I can't breathe 7-12-22", credit: collaborativeCredit },
  { id: "TTPQ4740BB0", title: "Arch Rock", credit: soloCredit },
];

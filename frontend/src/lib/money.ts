/**
 * The notes and coins shown on the front page, sign-in pages and portals, and the colours they give the page.
 * Every pattern here is our own drawing. Pictures of real South African notes and coins need written
 * permission from the South African Reserve Bank, so none are used.
 */
export type Scene = {
  value: string; words: string; fact: string; coin: boolean;
  main: string; soft: string; background: string; ink: string; line: string; deep: string;
};

const SILVER = {
  coin: true, main: "#3C454D", soft: "#EFF1F3", ink: "#1B2126", line: "#7D868E", deep: "#20262B",
  background: "linear-gradient(115deg, #C2C8CD, #FFFFFF 22%, #B7BEC4 44%, #EEF1F3 62%, #AAB2B9 82%, #E4E8EA)",
};
const note = (main: string, soft: string, from: string, to: string, line: string, deep: string) =>
  ({ coin: false, main, soft, ink: "#FFFFFF", line, deep, background: `linear-gradient(150deg, ${from}, ${to})` });

export const SCENES: Scene[] = [
  { value: "R10", words: "Ten rand", ...note("#1C6842", "#EDF6F0", "#23784E", "#155235", "#A5E0BF", "#0D3B25"),
    fact: "On 27 April 1994, South Africans of every race voted together for the first time." },
  { value: "R20", words: "Twenty rand", ...note("#74441F", "#F6F0EA", "#82502C", "#5F3719", "#E3BE98", "#432510"),
    fact: "On 9 August 1956, about 20 000 women marched to the Union Buildings against the pass laws." },
  { value: "R50", words: "Fifty rand", ...note("#B02C58", "#FCEEF3", "#CB3F6B", "#A32650", "#FFB9CF", "#6E1434"),
    fact: "On 16 June 1976, Soweto students marched against being taught in Afrikaans." },
  { value: "R100", words: "One hundred rand", ...note("#1F5AA0", "#EDF3FA", "#2464B0", "#174682", "#A9CFFF", "#0E3161"),
    fact: "The Freedom Charter was adopted at Kliptown, Soweto, on 26 June 1955." },
  { value: "R200", words: "Two hundred rand", ...note("#A84708", "#FBF3EB", "#B9500B", "#9A3F06", "#FFB877", "#6B2A02"),
    fact: "Nelson Mandela walked free on 11 February 1990, after 27 years in prison." },
  { value: "R5", words: "Five rand", ...SILVER, fact: "The word stokvel is often traced to the \"stock fairs\" of the Eastern Cape in the 1800s." },
  { value: "R2", words: "Two rand", ...SILVER, fact: "The rand replaced the South African pound on 14 February 1961." },
  { value: "R1", words: "One rand", ...SILVER, fact: "The rand is named after the Witwatersrand, the gold-bearing ridge at Johannesburg." },
];
/** Lender and administrator screens keep one steady colour. */
export const STEADY = 4;
export const EVERY_MS = 7000;

const triplet = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");
/** CSS variables read by the Tailwind colours. */
export const themeVars = (s: Scene) => ({ "--lime": triplet(s.main), "--forest": triplet(s.soft), "--passport": s.main }) as React.CSSProperties;
/** For anything printed straight onto a note or coin: text, links and buttons all use that note's ink. */
export const inkVars = (s: Scene) => ({ "--ivory": triplet(s.ink), "--sage": triplet(s.ink), "--lime": triplet(s.ink), "--line": triplet(s.ink),
  "--forest": s.coin ? "255 255 255" : triplet(s.main), "--pine": s.coin ? "255 255 255" : triplet(s.deep) }) as React.CSSProperties;

/** One unbroken line, the way a geometric lathe draws a banknote rosette. */
export function rosette(radius: number, swing: number, waves: number, turns: number, points: number, squash = 1, cx = 284, cy = 142): string {
  const at = Array.from({ length: points + 1 }, (_, i) => {
    const t = (2 * Math.PI * turns * i) / points;
    const r = radius + swing * Math.sin((waves * t) / turns);
    return `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * squash * Math.sin(t)).toFixed(1)}`;
  });
  return `M${at.join("L")}`;
}
/** A band of crossing waves, as on the edge of a note. */
export function waves(y: number, swing: number, cycles: number, lines: number, phase = 0, width = 1120): string {
  return Array.from({ length: lines }, (_, j) => {
    const p = (j * Math.PI) / lines + phase;
    const at: string[] = [];
    for (let x = -5; x < width + 8; x += 9) at.push(`${x} ${(y + swing * Math.sin(((cycles * x) / 390) * 2 * Math.PI + p) * Math.cos((x / 390) * 3 + p * 0.5)).toFixed(1)}`);
    return `M${at.join("L")}`;
  }).join("");
}
const SHAPE: Record<string, [number, number, number]> = { R10: [17, 7, 0.98], R20: [23, 9, 0.9], R50: [29, 11, 1], R100: [19, 8, 0.86], R200: [31, 12, 1] };
export function notePaths(value: string) {
  const [n, m, q] = SHAPE[value];
  return { outer: rosette(116, 8, n * 2 + 1, 3, 520, q), middle: rosette(70, 34, n, m, 760, q), inner: rosette(44, 15, n - 4, m - 2, 420, q) };
}
export const NOTE_WAVES = waves(236, 15, 3, 9) + waves(20, 11, 4, 7, 1) + waves(128, 60, 1.2, 11, 0.4);

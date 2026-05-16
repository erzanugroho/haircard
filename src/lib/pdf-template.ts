import type { ReportData } from "./report-data";

export interface PDFImages {
  userPhoto: string;
  colorDraping: string[];
  outfitMockups: string[];
  formalOutfitMockups: string[];
  makeupLooks: string[];
  accessoryMockups?: string[];
  finishingMockups?: string[];
}

const COLOR_MAP: Record<string, string> = {
  terracotta: "#C07860",
  "dusty rose": "#C99AA0",
  olive: "#7A7A45",
  "olive green": "#7A7A45",
  "warm camel": "#C5946B",
  "sage green": "#A7B9A2",
  "burnt orange": "#D17A4A",
  "dusty blue": "#8DA3B8",
  mauve: "#B68AAE",
  lavender: "#C9BFDD",
  lilac: "#BBA6CF",
  "soft lavender": "#B9B2D6",
  "rose taupe": "#B1909A",
  "slate blue": "#6B7D9A",
  "light gray": "#BFC4CC",
  "soft taupe": "#C9B8A8",
  taupe: "#8B7D6B",
  beige: "#E1C699",
  "cool beige": "#D6D2C8",
  mustard: "#D4A017",
  coral: "#E48176",
  "coral bright": "#FF6F61",
  "orange burnt": "#D8692C",
  navy: "#2C3E5A",
  "navy soft": "#3B4A6B",
  "navy deep": "#0E1A2B",
  cream: "#F4EADB",
  "cream/broken white": "#F0E6D2",
  "broken white": "#F0E6D2",
  ivory: "#F8F1E4",
  "warm beige": "#D9C4A8",
  mocha: "#7A5A45",
  "chocolate brown": "#5C3A21",
  chocolate: "#5C3A21",
  brown: "#6B4423",
  charcoal: "#3A3A3A",
  "neon pink": "#FF1493",
  "electric blue": "#4169E1",
  silver: "#C0C0C0",
  "silver-grey": "#B8B8B8",
  "cool gray": "#8E8E93",
  "bright purple": "#9B30FF",
  gold: "#D4AF37",
  "rose gold": "#B76E79",
  sage: "#A7B9A2",
  pearl: "#F0EAE4",
  peach: "#F5C6A5",
  blush: "#EEC8C9",
  "warm gray": "#9B9389",
  khaki: "#BDB76B",
  champagne: "#E8D9A9",
  tan: "#C99868",
  bronze: "#7E5A3B",
  caramel: "#A47148",
  camel: "#C19A6B",
  sand: "#E0CDA9",
  stone: "#A99985",
  linen: "#EADCC6",
  maroon: "#7A2B2E",
  burgundy: "#6E1F2E",
  "forest green": "#355E3B",
  emerald: "#2E6F4E",
  teal: "#1B5E6E",
  "deep teal": "#0E4A58",
  "pure black": "#0A0A0A",
  black: "#0A0A0A",
  "cool pink": "#E3A4B6",
  "ice blue": "#D6E6F2",
  "sky blue": "#A7C6E2",
  plum: "#7A4069",
  rust: "#A34E2B",
  yellow: "#D4B53A",
  honey: "#C89A42",
  butter: "#E9D58B",
  "soft gray": "#BFC4CC",
  nude: "#D4B5A0",
  "warm white": "#FFF8E7",
};

function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] || char);
}

function clampText(value: unknown, fallback: string, max = 999): string {
  const text = String(value || fallback).trim();
  return text.length > max ? `${text.slice(0, max - 1)}...` : text;
}

function padForRender<T>(items: T[] | undefined | null, min: number, fallback: T): T[] {
  const out = Array.isArray(items) ? [...items] : [];
  while (out.length < min && fallback !== undefined) {
    out.push(out.length ? out[out.length - 1] : fallback);
  }
  return out;
}

function cleanList(items: string[] | undefined | null): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items || []) {
    const text = String(item || "").trim();
    if (!text || text === "-" || /^n\/?a$/i.test(text)) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
  }
  return out;
}

function scoreDisplay(score: number | null | undefined): string {
  const n = typeof score === "number" && Number.isFinite(score) ? score : 0;
  return (n > 10 ? n / 10 : n).toFixed(1);
}

function scorePercent(score: number | null | undefined): number {
  const n = typeof score === "number" && Number.isFinite(score) ? score : 0;
  const normalized = n > 10 ? n : n * 10;
  return Math.max(0, Math.min(100, normalized));
}

function hexFor(colorName: string): string {
  if (!colorName) return "#D0C5B0";
  const trimmed = colorName.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) return trimmed;
  const full = trimmed.toLowerCase();
  const variants = [
    full,
    full.replace(/[_\s-]+/g, " "),
    full.split(/[\s(/]/)[0],
  ];
  for (const v of variants) {
    if (COLOR_MAP[v]) return COLOR_MAP[v];
  }
  return "#D0C5B0";
}

function img(src: string | undefined, className = "photo", alt = ""): string {
  if (!src) return `<div class="${className} photo-fallback" aria-label="${esc(alt)}">${faceSilhouette()}</div>`;
  return `<img class="${className}" src="${esc(src)}" alt="${esc(alt)}">`;
}

function imageAt(list: string[] | undefined, index: number, fallback: string): string {
  return list?.[index] || fallback;
}

function faceSilhouette(): string {
  return `<svg viewBox="0 0 420 560" xmlns="http://www.w3.org/2000/svg" role="img">
    <rect width="420" height="560" fill="#cab8a4"/>
    <circle cx="210" cy="185" r="70" fill="#ad9984" opacity=".7"/>
    <path d="M92 430c55-75 181-75 236 0v130H92z" fill="#a78f78" opacity=".75"/>
  </svg>`;
}

function icon(name: string): string {
  const paths: Record<string, string> = {
    heart: `<path d="M12 21s-7-4.6-9.4-9.1C.7 8.3 2.3 4.8 5.9 4.3c2-.3 3.7.6 4.8 2.1 1.1-1.5 2.8-2.4 4.8-2.1 3.6.5 5.2 4 3.3 7.6C16.4 16.4 12 21 12 21z"/>`,
    star: `<path d="M12 2l2.8 6.3 6.8.7-5.1 4.5 1.5 6.7-6-3.5-6 3.5 1.5-6.7L2.4 9l6.8-.7z"/>`,
    target: `<path d="M12 2a10 10 0 1010 10h-2a8 8 0 11-8-8V2zm1 1v8h8v2h-8v8h-2V3z"/>`,
    palette: `<path d="M12 3C7 3 3 6.6 3 11.2c0 3.8 3.2 7 7.2 7h1.1c.7 0 1.1.4 1.1 1 0 .8.7 1.3 1.5 1.1 4.1-.9 7.1-4.3 7.1-8.4C21 6.9 17 3 12 3zM7.3 11a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm3-3a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm4.2.3a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm2.6 3.7a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6z"/>`,
    check: `<path d="M9.3 16.8L4.8 12.3l1.7-1.7 2.8 2.8 7-7 1.7 1.7z"/>`,
    x: `<path d="M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/>`,
    person: `<path d="M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9c.4-4 3.2-6.5 7-6.5s6.6 2.5 7 6.5z"/>`,
    bag: `<path d="M6 8V6a6 6 0 0112 0v2h2v13H4V8zm3 0h6V6a3 3 0 00-6 0z"/>`,
    shirt: `<path d="M8 4l2 1.3a4 4 0 004 0L16 4l5 3-2 4-2-1v10H7V10l-2 1-2-4z"/>`,
    glasses: `<path d="M3 10h5.2c1.5 0 2.6 1.1 2.8 2.5h2c.2-1.4 1.3-2.5 2.8-2.5H21v2h-1l-1.1 4.1c-.4 1.4-1.6 2.4-3.1 2.4h-.6c-1.5 0-2.8-1-3.1-2.4L11.3 14h-2l-.6 2.1c-.4 1.4-1.6 2.4-3.1 2.4H5c-1.5 0-2.8-1-3.1-2.4L1 12H0v-2zm2 2l.8 3.6c.1.5.5.9 1 .9h.6c.5 0 .9-.4 1-.9L9.2 12zm9.8 0l.8 3.6c.1.5.5.9 1 .9h.6c.5 0 .9-.4 1-.9L19 12z"/>`,
    light: `<path d="M9 21h6v-2H9zm3-19a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/>`,
  };
  return `<svg class="ico" viewBox="0 0 24 24" fill="currentColor">${paths[name] || paths.star}</svg>`;
}

function header(page: number, total = 10, middle = ""): string {
  return `<div class="topbar">
    <div class="brand">facecard.fyi</div>
    <div class="top-mid">${esc(middle)}</div>
    <div class="page-no">${String(page).padStart(2, "0")} / ${String(total).padStart(2, "0")}</div>
  </div>`;
}

function softCard(content: string, className = ""): string {
  return `<div class="soft-card ${className}">${content}</div>`;
}

function chips(colors: string[], limit = 6): string {
  return cleanList(colors).slice(0, limit).map((c) => `
    <div class="chip">
      <i style="background:${hexFor(c)}"></i>
      <small>${esc(c)}</small>
    </div>
  `).join("");
}

function bulletList(items: string[], limit = 4): string {
  return `<ul class="bullets">${items.slice(0, limit).map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
}

function metricStrip(r: ReportData): string {
  return `<div class="metric-strip">
    <div>${icon("heart")}<b>Arketipe</b><span>${esc(r.archetype)}</span></div>
    <div>${icon("star")}<b>Skor Saat Ini</b><span>${scoreDisplay(r.current_score)} / 10</span></div>
    <div>${icon("target")}<b>Potensi Skor</b><span>${scoreDisplay(r.potential_score)} / 10</span></div>
    <div>${icon("light")}<b>Fokus Utama</b><span>${esc(r.cover_summary.focus_areas?.[0] || "Styling yang lebih rapi")}</span></div>
  </div>`;
}

function pageWrap(page: number, content: string, middle = ""): string {
  return `<section class="page">${header(page, 10, middle)}${content}</section>`;
}

export function generatePDFHtml(report: ReportData, images: PDFImages): string {
  const r = report;
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@400;600;700;800;900&display=swap');

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: #f7f2ea;
  color: #2c2425;
  font-family: 'Inter', Arial, sans-serif;
  font-size: 12px;
  line-height: 1.36;
  -webkit-font-smoothing: antialiased;
}
:root {
  --paper: #fbf7f0;
  --ink: #2c2425;
  --muted: #675f61;
  --rose: #bd7075;
  --rose-dark: #a95661;
  --rose-soft: #f7e6e2;
  --rose-pale: #fbefed;
  --line: #d8c7ba;
  --line-soft: #eaded3;
  --sage: #8c9b82;
}
.page {
  width: 794px;
  height: 1123px;
  padding: 31px 36px 28px;
  background: var(--paper);
  page-break-after: always;
  overflow: hidden;
  position: relative;
}
.page:last-child { page-break-after: avoid; }
.topbar {
  height: 31px;
  border-bottom: 1.4px solid var(--line);
  display: grid;
  grid-template-columns: 210px 1fr 120px;
  align-items: start;
  gap: 12px;
  margin-bottom: 24px;
}
.brand {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 21px;
  line-height: 1;
  color: #2a2423;
  letter-spacing: -.02em;
}
.top-mid {
  text-align: center;
  color: var(--rose-dark);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .13em;
  font-size: 12px;
  padding-top: 3px;
}
.page-no {
  justify-self: end;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 22px;
  font-weight: 700;
  color: #231b1c;
  line-height: 1;
}
.page-no.pill, .cover-pill {
  font-family: 'Inter', Arial, sans-serif;
  background: linear-gradient(135deg, #b96d70, #c88178);
  color: white;
  border-radius: 10px;
  padding: 9px 20px;
  font-weight: 800;
}
h1, h2, h3 { margin: 0; }
.display {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 54px;
  line-height: .95;
  letter-spacing: -.035em;
  font-weight: 800;
}
.display.big { font-size: 62px; line-height: .94; }
.display .rose, .rose { color: var(--rose); }
.subhead {
  color: var(--rose);
  font-size: 20px;
  font-weight: 700;
  margin-top: 8px;
  font-family: 'Playfair Display', Georgia, serif;
}
.body-copy {
  color: #353031;
  font-size: 15px;
  line-height: 1.55;
  margin-top: 16px;
  max-width: 430px;
}
.soft-card {
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  background: rgba(255,255,255,.45);
  box-shadow: 0 2px 8px rgba(92,70,56,.045);
}
.rose-card {
  background: var(--rose-pale);
  border-color: #eccdcb;
}
.photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 38%;
  display: block;
}
.photo-fallback {
  overflow: hidden;
  background: #cab8a4;
}
.photo-frame {
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
  background: #d2c0ac;
}
.ico {
  width: 18px;
  height: 18px;
  vertical-align: middle;
}
.round-ico {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: white;
  background: var(--rose);
  flex: 0 0 44px;
}
.label {
  color: var(--rose-dark);
  text-transform: uppercase;
  letter-spacing: .11em;
  font-size: 11px;
  font-weight: 800;
}
.serif {
  font-family: 'Playfair Display', Georgia, serif;
}
.script {
  font-family: 'Caveat', cursive;
  color: var(--rose);
}
.rule-title {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 12px;
  align-items: center;
  color: #2d2526;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 20px;
  font-weight: 800;
  margin: 22px 0 14px;
}
.rule-title span {
  height: 1.4px;
  background: var(--line);
}
.metric-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255,255,255,.38);
}
.metric-strip div {
  min-height: 58px;
  display: grid;
  grid-template-columns: 38px 1fr;
  grid-template-rows: auto auto;
  column-gap: 8px;
  align-content: center;
  padding: 10px 12px;
  border-right: 1px solid var(--line-soft);
}
.metric-strip div:last-child { border-right: 0; }
.metric-strip .ico {
  grid-row: 1 / 3;
  align-self: center;
  color: var(--rose);
  width: 30px;
  height: 30px;
}
.metric-strip b {
  color: var(--rose-dark);
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 14px;
  line-height: 1.1;
}
.metric-strip span {
  color: #2e292b;
  font-size: 12px;
  font-weight: 600;
}
.bullets {
  margin: 0;
  padding-left: 18px;
}
.bullets li {
  margin: 3px 0;
}
.chip-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  flex-wrap: wrap;
}
.chip {
  width: 52px;
  text-align: center;
}
.chip i {
  display: block;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  margin: 0 auto 5px;
  border: 1px solid rgba(120,100,90,.22);
}
.chip small {
  display: block;
  font-size: 9.3px;
  line-height: 1.1;
  color: #4d4648;
  font-weight: 600;
}
.mini-note {
  background: var(--rose-pale);
  border: 1px solid #eed6d2;
  border-radius: 11px;
  color: #4a4142;
  padding: 11px 14px;
}
.bar {
  height: 13px;
  background: #f1dcd9;
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid #dfbcb9;
}
.bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #bd6f72, #9f585f);
  border-radius: 999px;
}
.dense-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 11px;
}
.dense-table th {
  background: #f0dbd7;
  color: var(--rose-dark);
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 14px;
  padding: 8px;
  border: 1px solid var(--line-soft);
}
.dense-table td {
  border: 1px solid var(--line-soft);
  padding: 7px 8px;
  vertical-align: top;
  color: #3d3839;
}
.section-band {
  background: linear-gradient(90deg, #bd6f72, #cc8078);
  color: white;
  border-radius: 9px 9px 0 0;
  padding: 8px 14px;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: .05em;
}
.quote-bar {
  background: linear-gradient(90deg, #b96570, #bf7474);
  color: white;
  border-radius: 8px;
  padding: 10px 20px;
  text-align: center;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 15px;
  font-style: italic;
}

/* Cover */
.cover-grid {
  display: grid;
  grid-template-columns: 295px 1fr;
  gap: 24px;
}
.cover-title {
  margin-top: 42px;
}
.score-panel {
  margin-top: 36px;
  width: 245px;
  overflow: hidden;
}
.score-panel .head {
  background: var(--rose);
  color: white;
  text-align: center;
  padding: 9px;
  text-transform: uppercase;
  letter-spacing: .08em;
  font-weight: 800;
  font-size: 14px;
}
.score-panel .body {
  padding: 16px 20px 17px;
}
.score-number {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 48px;
  line-height: 1;
}
.score-number span {
  font-size: 23px;
}
.compare-labels {
  display: grid;
  grid-template-columns: 1fr 36px 1fr;
  align-items: end;
  gap: 10px;
  color: #2e292b;
  text-align: center;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: .04em;
  text-transform: uppercase;
  margin-bottom: 9px;
}
.compare-labels .arrow {
  color: var(--rose);
  font-size: 42px;
  line-height: .7;
  font-family: 'Caveat', cursive;
  transform: rotate(-8deg);
}
.before-after {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
}
.before-after .photo-frame {
  height: 326px;
  border-radius: 8px;
}
.archetype-card {
  display: grid;
  grid-template-columns: 94px 1fr;
  overflow: hidden;
  margin-top: 16px;
  min-height: 104px;
}
.archetype-card .icon-panel {
  background: var(--rose);
  color: white;
  display: grid;
  place-items: center;
}
.archetype-card .copy {
  padding: 15px 22px;
}
.feature-strip {
  display: grid;
  grid-template-columns: 82px 1fr 250px;
  align-items: center;
  margin-top: 16px;
  overflow: hidden;
  min-height: 112px;
}
.feature-strip .photo-frame { height: 112px; border-radius: 0; border: 0; }
.summary-four {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  overflow: hidden;
}
.summary-four div {
  min-height: 76px;
  padding: 8px 9px;
  text-align: center;
  border-right: 1px dashed var(--line);
}
.summary-four div:last-child { border-right: 0; }
.summary-four .round-ico {
  margin: 0 auto 6px;
  width: 32px;
  height: 32px;
  background: var(--rose);
}
.summary-four h4 {
  margin: 0 0 4px;
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: .07em;
}
.summary-four p {
  margin: 0;
  color: #4c4547;
  font-size: 8.8px;
  line-height: 1.2;
}

/* Common cards */
.info-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.info-card {
  padding: 15px;
}
.info-card h3 {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 18px;
  margin-bottom: 11px;
  border-bottom: 1px solid var(--line);
  padding-bottom: 9px;
  text-align: center;
}
.icon-row {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 11px;
  margin-bottom: 12px;
}
.icon-row h4 {
  margin: 0 0 3px;
  font-size: 14px;
}
.icon-row p {
  margin: 0;
  color: #51494b;
  font-size: 12px;
}

/* Color */
.analysis-top {
  display: grid;
  grid-template-columns: 165px 1fr 230px;
  gap: 20px;
  align-items: start;
  margin-top: 26px;
}
.season-card {
  padding: 14px 15px;
}
.season-row {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 12px;
  align-items: center;
  padding: 9px 0;
}
.reason-list {
  border-left: 1px solid var(--line);
  padding-left: 18px;
}
.reason-list li {
  list-style: none;
  margin: 0 0 18px;
  font-size: 13px;
  font-weight: 650;
  color: #4b4446;
}
.color-photo-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}
.color-photo-grid.three { grid-template-columns: repeat(3, 1fr); }
.color-photo {
  text-align: center;
}
.color-photo .photo-frame {
  height: 182px;
  border-radius: 8px;
}
.color-photo h4 {
  font-family: 'Playfair Display', Georgia, serif;
  color: #4a3437;
  font-size: 16px;
  margin: 9px 0 3px;
}
.color-photo p {
  margin: 0;
  color: #423b3d;
  font-size: 11px;
  line-height: 1.35;
}
.palette-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 9px 11px;
  margin-top: 12px;
}
.palette-row .swatch {
  text-align: center;
}
.palette-row i {
  display: block;
  height: 34px;
  border-radius: 7px;
  border: 1px solid rgba(95,80,70,.15);
  margin-bottom: 7px;
}

/* Look cards */
.look-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
.look-card {
  overflow: hidden;
}
.look-card .look-head {
  background: linear-gradient(90deg, #b9666f, #c67b76);
  color: white;
  text-transform: uppercase;
  letter-spacing: .06em;
  font-size: 13px;
  font-weight: 800;
  text-align: center;
  padding: 7px;
}
.look-card .photo-frame {
  height: 214px;
  border: 0;
  border-radius: 0;
}
.look-card .look-body {
  padding: 8px 11px 9px;
}
.look-card h3 {
  color: var(--rose-dark);
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 14px;
  margin-bottom: 5px;
}
.look-card p {
  margin: 0 0 6px;
  font-size: 9.4px;
}
.look-card .bullets {
  padding-left: 13px;
  font-size: 8.5px;
  line-height: 1.18;
}
.look-card .bullets li {
  margin: 1px 0;
}
.look-card .focus {
  margin-top: 6px;
  background: #f6ede6;
  border: 1px solid var(--line-soft);
  border-radius: 8px;
  padding: 6px;
  font-size: 8.4px;
}
.tips-panel {
  display: grid;
  grid-template-columns: 285px 1fr;
  gap: 20px;
  margin-top: 12px;
}
.tips-list .icon-row {
  border-bottom: 1px solid var(--line-soft);
  margin: 0;
  padding: 4px 0;
}
.tips-list .icon-row .round-ico {
  width: 34px;
  height: 34px;
  flex-basis: 34px;
}
.tips-list .icon-row h4 {
  font-size: 11px;
}
.tips-list .icon-row p {
  font-size: 9px;
  line-height: 1.22;
}

/* Hijab */
.hijab-grid {
  display: grid;
  grid-template-columns: 104px repeat(4, 1fr);
  gap: 7px;
}
.hijab-grid.second { grid-template-columns: 104px repeat(3, 1fr); margin-top: 6px; }
.hijab-rule {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 12px;
  align-items: center;
  color: #2d2526;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 18px;
  font-weight: 800;
  margin: 13px 0 8px;
}
.hijab-rule span {
  height: 1.2px;
  background: var(--line);
}
.side-label {
  border-radius: 8px;
  background: var(--rose);
  color: white;
  height: 150px;
  padding: 12px 11px;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.05;
  overflow: hidden;
}
.side-label.sage { background: var(--sage); }
.hijab-card {
  overflow: hidden;
  height: 150px;
  min-height: 0;
}
.hijab-card .photo-frame {
  height: 72px;
  border-radius: 0;
  border: 0;
}
.hijab-card .num {
  position: absolute;
  background: var(--rose-dark);
  color: white;
  width: 25px;
  height: 25px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  margin: 6px;
  font-weight: 800;
}
.hijab-card .copy {
  padding: 5px 8px;
}
.hijab-card h4 {
  margin: 0 0 3px;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 11px;
}
.hijab-card p {
  margin: 0;
  font-size: 7.8px;
  line-height: 1.12;
}
.hijab-color-row .chip {
  width: 39px;
}
.hijab-color-row .chip i {
  width: 27px;
  height: 27px;
  margin-bottom: 3px;
}
.hijab-color-row .chip small {
  font-size: 7.5px;
}
.hijab-color-row .chip-row {
  gap: 7px;
}
.hijab-color-row .label {
  font-size: 9px;
}

/* Accessory */
.glasses-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.accessory-card {
  overflow: hidden;
}
.accessory-card .photo-frame {
  height: 188px;
  border: 0;
  border-radius: 0;
  background: #d2c6ba;
}
.accessory-card h3 {
  font-family: 'Playfair Display', Georgia, serif;
  text-align: center;
  font-size: 15px;
  color: #51363b;
  background: #f6ebe8;
  margin: 0;
  padding: 6px;
}
.accessory-card .copy {
  padding: 8px 11px 10px;
}
.accessory-card .bullets {
  padding-left: 14px;
  font-size: 9px;
  line-height: 1.22;
}
.accessory-card .bullets li {
  margin: 2px 0;
}
.mini-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.mini-accessory {
  display: grid;
  grid-template-columns: 110px 1fr;
  overflow: hidden;
}
.mini-accessory .photo-frame {
  border: 0;
  border-radius: 0;
  height: 90px;
}
.mini-accessory .copy {
  padding: 10px;
}

/* Wardrobe */
.wardrobe-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.wardrobe-card {
  overflow: hidden;
}
.wardrobe-card .photo-frame {
  height: 214px;
  border-radius: 0;
  border: 0;
}
.wardrobe-card .num {
  position: absolute;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--rose-dark);
  color: white;
  display: grid;
  place-items: center;
  margin: 9px;
  font-size: 14px;
  font-weight: 800;
}
.wardrobe-card .copy {
  padding: 8px 11px 10px;
}
.wardrobe-card h3 {
  font-family: 'Playfair Display', Georgia, serif;
  color: var(--rose-dark);
  font-size: 16px;
  margin-bottom: 5px;
}
.wardrobe-card p {
  margin: 0 0 3px;
  font-size: 8.7px;
  line-height: 1.18;
}
.formal-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 7px;
}
.formal-card .photo-frame {
  height: 286px;
  border-radius: 0;
  border: 0;
}
.formal-card .num {
  position: absolute;
  background: var(--rose-dark);
  color: white;
  width: 29px;
  height: 29px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  margin: 7px;
  font-weight: 800;
}
.formal-card h3 {
  font-family: 'Playfair Display', Georgia, serif;
  color: var(--rose-dark);
  font-size: 12.5px;
  margin: 7px 0 4px;
}
.formal-card ul {
  margin: 0;
  padding-left: 14px;
  font-size: 8.3px;
  line-height: 1.22;
}
.formal-card p {
  margin: 5px 0 0;
  font-size: 8.2px;
  line-height: 1.2;
}

/* Finishing */
.identity-card {
  display: grid;
  grid-template-columns: 1fr 128px;
  height: 150px;
  overflow: hidden;
}
.identity-card .copy {
  padding: 14px 16px;
}
.identity-card .photo-frame {
  border: 0;
  border-radius: 0;
  height: 150px;
}
.finish-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 13px;
}
.finish-card {
  overflow: hidden;
  min-height: 128px;
}
.finish-card .product-visual {
  height: 46px;
  background: linear-gradient(135deg, #f6ede8, #e5d2c4);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.finish-card .product-visual i {
  display: block;
  width: 42px;
  height: 24px;
  border-radius: 50%;
  background: rgba(152,116,85,.35);
  box-shadow: 36px 4px 0 rgba(188,150,112,.32), -34px 6px 0 rgba(213,190,164,.45);
}
.finish-card .copy {
  padding: 8px 10px;
}
.finish-card h3 {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 14px;
  margin-bottom: 5px;
}
.finish-card .idx {
  display: inline-grid;
  place-items: center;
  width: 23px;
  height: 23px;
  border-radius: 50%;
  background: var(--rose-dark);
  color: white;
  margin-right: 8px;
  font-size: 10px;
}
.finish-card .bullets {
  padding-left: 13px;
  font-size: 8.3px;
  line-height: 1.17;
}
.finish-card .bullets li {
  margin: 1px 0;
}
.finish-card b,
.finish-card p {
  font-size: 8.7px;
  line-height: 1.18;
}
.starter-set {
  margin-top: 8px;
  overflow: hidden;
}
.starter-set .items {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  padding: 8px 10px;
  text-align: center;
  font-size: 8.4px;
}
.starter-set i {
  display: block;
  margin: 0 auto 4px;
  width: 32px;
  height: 22px;
  border-radius: 999px;
  background: #d7c1ab;
}

/* Shopping */
.shopping-hero {
  display: grid;
  grid-template-columns: 1fr 175px;
  gap: 24px;
  align-items: start;
}
.shopping-hero .photo-frame {
  height: 226px;
}
.shopping-hero .body-copy {
  font-size: 13px;
  line-height: 1.45;
  margin-top: 12px;
}
.shopping-summary {
  margin: 11px 0 10px;
}
.shopping-summary .metric-strip div {
  min-height: 49px;
  padding: 7px 10px;
}
.shopping-summary .metric-strip .ico {
  width: 26px;
  height: 26px;
}
.shopping-summary .metric-strip b {
  font-size: 13px;
}
.shopping-summary .metric-strip span {
  font-size: 10px;
}
.shopping-section {
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 5px;
}
.shopping-section .section-band {
  padding: 4px 10px;
  font-size: 15px;
  line-height: 1;
  letter-spacing: .04em;
}
.shopping-section .dense-table {
  font-size: 7.7px;
  line-height: 1.08;
}
.shopping-section .dense-table th {
  font-size: 9.6px;
  padding: 3px 4px;
}
.shopping-section .dense-table td {
  padding: 3px 4px;
}
.shopping-section .dense-table th:nth-child(1),
.shopping-section .dense-table td:nth-child(1) { width: 17%; }
.shopping-section .dense-table th:nth-child(2),
.shopping-section .dense-table td:nth-child(2) { width: 34%; }
.shopping-section .dense-table th:nth-child(3),
.shopping-section .dense-table td:nth-child(3) { width: 27%; }
.shopping-section .dense-table th:nth-child(4),
.shopping-section .dense-table td:nth-child(4) { width: 22%; }
.shopping-section .dense-table td:first-child {
  font-weight: 700;
  font-size: 8px;
}
.shopping-tips {
  margin-top: 6px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  padding: 6px 12px;
  display: grid;
  grid-template-columns: 130px repeat(4, 1fr);
  gap: 8px;
  color: #5d5556;
  font-size: 8.8px;
  font-weight: 700;
}
.shopping-tips b {
  color: var(--rose-dark);
  display: block;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 13px;
  margin-bottom: 0;
}
</style>
</head>
<body>
${renderCover(r, images)}
${renderStyleMap(r, images)}
${renderColorDirection(r, images)}
${renderMakeupDirection(r, images)}
${renderHijabStyling(r, images)}
${renderAccessoryDirection(r, images)}
${renderCasualWardrobe(r, images)}
${renderFormalWardrobe(r, images)}
${renderFinishingPieces(r, images)}
${renderShoppingList(r, images)}
</body>
</html>`;
}

function renderCover(r: ReportData, images: PDFImages): string {
  const current = scorePercent(r.current_score);
  const potential = scorePercent(r.potential_score);
  const summary = [
    { iconName: "person", title: r.hijab_styling.relevant ? "Hijab Styling" : "Hair Styling", text: r.hijab_styling.relevant ? r.hijab_styling.summary : (r.style_map.styling_focus[0] || "Rapikan framing rambut dan detail dekat wajah.") },
    { iconName: "palette", title: "Warna & Outfit", text: r.color_direction.summary || "Pilih palet yang menyatu dengan tone kulit." },
    { iconName: "star", title: "Makeup Sehari-hari", text: r.makeup_direction.principles[0] || "Gunakan teknik natural yang menonjolkan fitur." },
    { iconName: "bag", title: "Aksesori & Detail", text: r.finishing_pieces.tips[0] || "Tambahkan finishing pieces yang proporsional." },
  ];

  return pageWrap(1, `
    <div class="cover-grid">
      <div>
        <div class="cover-title">
          <div class="serif" style="font-size:30px;">Hai, <span class="rose">${esc(r.user_name)}</span></div>
          <h1 class="display big" style="margin-top:20px;">Ringkasan<br>Laporan Wajah</h1>
          <p class="body-copy">${esc(clampText(r.cover_summary.subheadline, "Panduan personal untuk tampil lebih rapi, segar, dan percaya diri setiap hari.", 120))}</p>
        </div>
        <div class="score-panel soft-card">
          <div class="head">Skor Saat Ini</div>
          <div class="body">
            <div class="score-number">${scoreDisplay(r.current_score)} <span>/ 10</span></div>
            <div class="bar"><i style="width:${current}%"></i></div>
            <div style="height:1px;border-top:1px dashed var(--line);margin:15px 0 12px;"></div>
            <div class="label" style="text-align:center;">Potensi Skor</div>
            <div class="score-number rose" style="font-size:42px;">${scoreDisplay(r.potential_score)} <span>/ 10</span></div>
            <div class="bar"><i style="width:${potential}%"></i></div>
          </div>
        </div>
        <div class="script" style="font-size:20px;text-align:center;width:100%;margin-top:10px;white-space:nowrap;">Sedikit penyesuaian, hasilnya naik signifikan!</div>
      </div>
      <div>
        <div class="compare-labels">
          <div>Dari gaya saat ini</div>
          <div class="arrow">-></div>
          <div></div>
        </div>
        <div class="before-after">
          <div class="photo-frame">${img(images.userPhoto, "photo", "Foto awal")}</div>
          <div class="photo-frame">${img(imageAt(images.colorDraping, 0, images.userPhoto), "photo", "Versi terbaik")}</div>
        </div>
        <div class="script" style="font-size:20px;text-align:center;margin-top:10px;">Lebih rapi di frame, warna yang menyatu,<br>tampilan jadi lebih terarah & effortless.</div>
        <div class="archetype-card soft-card">
          <div class="icon-panel">${icon("person")}</div>
          <div class="copy">
            <div class="label">Archetype Kamu</div>
            <div class="serif" style="font-size:28px;font-weight:800;margin-top:5px;">${esc(r.archetype)}</div>
            <p style="margin:6px 0 0;font-size:12.5px;color:#4d4547;">${esc(clampText(r.cover_summary.headline, "Kesan hangat, ramah, dan approachable.", 110))}</p>
          </div>
        </div>
      </div>
    </div>
    <div class="feature-strip soft-card">
      <div style="display:grid;place-items:center;"> <div class="round-ico">${icon("heart")}</div></div>
      <div>
        <div class="label">Fitur Terbaik Kamu</div>
        <div class="serif" style="font-size:22px;font-weight:800;">${esc(r.cover_summary.best_feature || "Senyum & Mata")}</div>
        <p style="margin:2px 0 0;font-size:11px;color:#4a4446;">${esc(clampText(r.style_map.best_feature_detail, "Ekspresi hangat membuat wajah mudah diingat.", 105))}</p>
      </div>
      <div class="photo-frame">${img(images.userPhoto, "photo", "Fitur terbaik")}</div>
    </div>
    <div class="summary-four">
      ${summary.map((item) => `<div><div class="round-ico">${icon(item.iconName)}</div><h4>${esc(item.title)}</h4><p>${esc(clampText(item.text, "", 92))}</p></div>`).join("")}
    </div>
    <div style="text-align:center;margin-top:12px;font-family:'Playfair Display',serif;font-size:16px;">Kamu sudah punya fondasi yang kuat. Dengan arah yang tepat, pesonamu akan semakin terpancar.</div>
  `);
}

function renderStyleMap(r: ReportData, images: PDFImages): string {
  const avoids = r.style_map.avoid || [];
  return pageWrap(2, `
    <div style="display:grid;grid-template-columns:360px 1fr;gap:28px;align-items:start;">
      <div class="photo-frame" style="height:414px;">${img(images.userPhoto, "photo", "Style map photo")}</div>
      <div>
        <h1 class="display" style="font-size:50px;margin-top:26px;">Style Map</h1>
        <div class="subhead">Peta Gaya Personal Kamu</div>
        <p class="body-copy">${esc(clampText(r.style_map.main_vibe, "Ringkasan visual untuk memahami kekuatan natural kamu dan arah gaya yang paling mendukung.", 220))}</p>
        ${softCard(`
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px;text-align:center;padding:23px 20px;">
            <div><b style="font-size:15px;">Skor Saat Ini</b><div class="score-number rose" style="font-size:45px;">${scoreDisplay(r.current_score)} <span>/ 10</span></div></div>
            <div><b style="font-size:15px;">Potensi</b><div class="score-number rose" style="font-size:45px;">${scoreDisplay(r.potential_score)} <span>/ 10</span></div></div>
            <div style="grid-column:1 / 3;" class="bar"><i style="width:${scorePercent(r.current_score)}%"></i></div>
          </div>
        `, "style-score")}
      </div>
    </div>
    ${softCard(`
      <div style="display:grid;grid-template-columns:210px 1fr;gap:18px;align-items:center;padding:15px 22px;">
        <div><div class="label">Arketipe Kamu</div><div class="serif" style="font-size:24px;font-weight:800;">${esc(r.archetype)}</div></div>
        <p style="font-size:16px;margin:0;color:#3d3839;">${esc(clampText(r.cover_summary.headline, "Kesan ramah, hangat, dan approachable.", 160))}</p>
      </div>
    `, "")}
    <div class="info-grid-3" style="margin-top:20px;">
      ${softCard(`<div class="info-card"><h3>Kekuatan Visual</h3>${bulletList([r.style_map.best_feature_detail, r.cover_summary.best_feature, r.style_map.visual_balance, "Warna netral membuat wajah jadi fokus."].filter(Boolean), 4)}</div>`)}
      ${softCard(`<div class="info-card"><h3>Arah Kontras & Warna</h3><p><b>${esc(r.style_map.contrast_direction || "Kontras ideal sedang")}</b></p><div class="bar" style="margin:14px 0 16px;"><i style="width:58%"></i></div><div class="chip-row">${chips(r.color_direction.best_colors, 6)}</div></div>`)}
      ${softCard(`<div class="info-card"><h3>Fokus Styling</h3>${bulletList(r.style_map.styling_focus, 4)}</div>`)}
    </div>
    ${softCard(`
        <div style="padding:16px 18px;text-align:center;">
        <div class="serif rose" style="font-size:22px;font-weight:800;">Yang Sebaiknya Dihindari</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px;">
          ${[avoids[0], avoids[1], avoids[2], "Layer berlebihan yang membuat tampilan berat."].map((a) => `<div>${icon("x")}<p style="margin:6px 0 0;">${esc(a || "Detail yang terlalu ramai.")}</p></div>`).join("")}
        </div>
      </div>
    `)}
    <div class="mini-note" style="margin-top:24px;font-size:16px;"><b class="serif">Inti Kuncinya</b> &nbsp; ${esc(clampText(r.cover_summary.short_quote, "Rapikan framing wajah, pilih warna yang menyatu, dan gunakan detail yang ringan.", 170))}</div>
  `);
}

function renderColorDirection(r: ReportData, images: PDFImages): string {
  const best = cleanList(r.color_direction.best_colors).slice(0, 5);
  const safe = cleanList(r.color_direction.safe_neutrals).slice(0, 3);
  const avoid = cleanList(r.color_direction.avoid_colors).slice(0, 3);
  const allBest = [...best, ...safe].slice(0, 10);
  return pageWrap(3, `
    <h1 class="display" style="font-size:48px;">Warna yang Paling<br>Cocok untuk Kamu</h1>
    <div class="subhead" style="font-family:Inter,Arial,sans-serif;font-size:15px;">Analisis berbasis foto, bukan sesi draping profesional.</div>
    <div class="analysis-top">
      ${softCard(`
        <div class="season-card">
          <div class="season-row"><div class="round-ico">${icon("palette")}</div><div><b>Season (Induk)</b><div class="serif" style="font-size:22px;">${esc(r.color_direction.season_guess || "Personal")}</div></div></div>
          <div style="border-top:1px solid var(--line-soft);"></div>
          <div class="season-row"><div class="round-ico">${icon("star")}</div><div><b>Subtipe 16-Season</b><div class="serif" style="font-size:22px;">${esc(r.color_direction.subtype || "Soft Warm")}</div></div></div>
        </div>
      `)}
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;">
        <div><div class="label">Undertone: <b style="color:#2d2526;">${esc(r.color_direction.undertone_guess || "Hangat")}</b></div><p>${esc(r.color_direction.summary || "Warna hangat lembut membuat wajah tampak segar.")}</p></div>
        <div><div class="label">Value: <b style="color:#2d2526;">${esc(r.color_direction.value || "Medium")}</b></div><p>Warna bernilai sedang membantu wajah tetap cerah dan tidak mengabu.</p></div>
        <div><div class="label">Chroma: <b style="color:#2d2526;">${esc(r.color_direction.chroma || "Lembut")}</b></div><p>Warna lembut paling selaras dengan kesan alami kamu.</p></div>
      </div>
      <ul class="reason-list">
        <li>${icon("check")} Kulit terlihat lebih hidup dengan warna yang tepat.</li>
        <li>${icon("check")} Kontras wajah lebih harmonis, bukan tajam.</li>
        <li>${icon("check")} Fitur terbaik tetap menjadi fokus utama.</li>
        <li>${icon("check")} Overall look terlihat rapi dan menyatu.</li>
      </ul>
    </div>
    ${softCard(`
      <div style="padding:14px;">
        <h2 class="serif" style="font-size:23px;margin-bottom:12px;">Warna Terbaik untuk Kamu</h2>
        <div class="color-photo-grid">
          ${best.map((color, i) => `<div class="color-photo"><div class="photo-frame">${img(imageAt(images.colorDraping, i, images.userPhoto), "photo", color)}</div><h4>${esc(color)}</h4><p>membuat wajah terlihat cerah & sehat</p></div>`).join("")}
        </div>
      </div>
    `, "")}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px;">
      ${softCard(`<div style="padding:13px;"><h2 class="serif" style="font-size:22px;margin-bottom:10px;">Warna Netral / Aman</h2><div class="color-photo-grid three">${safe.map((color, i) => `<div class="color-photo"><div class="photo-frame" style="height:146px;">${img(imageAt(images.colorDraping, best.length + i, images.userPhoto), "photo", color)}</div><h4>${esc(color)}</h4></div>`).join("")}</div></div>`)}
      ${softCard(`<div style="padding:13px;"><h2 class="serif" style="font-size:22px;margin-bottom:10px;">Warna yang Sebaiknya Dihindari</h2><div class="color-photo-grid three">${avoid.map((color, i) => `<div class="color-photo"><div class="photo-frame" style="height:146px;">${img(imageAt(images.colorDraping, best.length + safe.length + i, images.userPhoto), "photo", color)}</div><h4>${esc(color)}</h4></div>`).join("")}</div></div>`)}
    </div>
    <div style="display:grid;grid-template-columns:1fr 260px;gap:18px;margin-top:16px;">
      <div><div class="serif" style="font-size:19px;font-weight:800;">Palet Warna Terbaik</div><div class="palette-row">${allBest.map((c) => `<div class="swatch"><i style="background:${hexFor(c)}"></i><small>${esc(c)}</small></div>`).join("")}</div></div>
      <div class="mini-note"><b>Ingat:</b><br>Warna terbaik adalah yang bikin kamu merasa paling nyaman dan percaya diri.</div>
    </div>
  `, "Laporan Premium - Warna");
}

function renderMakeupDirection(r: ReportData, images: PDFImages): string {
  const looks = r.makeup_direction.daily_looks.slice(0, 3);
  const safeMakeupColors = cleanList([...r.color_direction.best_colors, ...r.color_direction.safe_neutrals]).slice(0, 10);
  return pageWrap(4, `
    <div style="display:grid;grid-template-columns:1fr 255px;gap:30px;align-items:start;">
      <div>
        <div class="label" style="font-size:14px;">Makeup Direction</div>
        <h1 class="display" style="font-size:44px;margin-top:10px;">Tampil Natural,<br>Hangat, dan Effortless</h1>
        <p class="body-copy" style="font-size:13px;line-height:1.45;margin-top:12px;">${esc(r.makeup_direction.principles.join(", ") || "Arah makeup yang menonjolkan kecerahan wajahmu dengan sentuhan yang mudah dipakai setiap hari.")}</p>
      </div>
      ${softCard(`<div style="padding:14px;"><div class="label" style="font-size:12px;">Prinsip Utama</div>${bulletList(r.makeup_direction.principles, 4)}</div>`)}
    </div>
    <div class="look-grid-3" style="margin-top:22px;">
      ${looks.map((look, i) => `
        <div class="look-card soft-card">
          <div class="look-head">${String(i + 1).padStart(2, "0")} &nbsp; ${esc(look.name)}</div>
          <div class="photo-frame">${img(imageAt(images.makeupLooks, i, images.userPhoto), "photo", look.name)}</div>
          <div class="look-body">
            <p style="text-align:center;font-size:10px;">${esc(look.goal || "Makeup natural untuk daily look.")}</p>
            <div style="border-top:1px dashed var(--line);margin:8px 0;"></div>
            <h3>${icon("check")} Works</h3>
            ${bulletList(look.works, 4)}
            <h3 style="margin-top:8px;">${icon("x")} Avoid</h3>
            ${bulletList(r.makeup_direction.avoid.slice(i, i + 3).length ? r.makeup_direction.avoid.slice(i, i + 3) : r.makeup_direction.avoid, 3)}
            <div class="focus"><b class="label">Fokus</b><br>${esc(look.final_impression || "Wajah segar, bersih, dan natural.")}</div>
          </div>
        </div>
      `).join("")}
    </div>
    <div class="tips-panel">
      ${softCard(`<div class="info-card tips-list" style="padding:11px;overflow:hidden;"><h3 style="font-size:16px;">Tips Fokus Area</h3>${["Kulit", "Alis", "Mata", "Pipi", "Bibir"].map((area, i) => `<div class="icon-row"><div class="round-ico" style="background:#f2dfdb;color:var(--rose-dark);">${icon(["person","star","palette","heart","target"][i] || "star")}</div><div><h4>${area}</h4><p>${esc(r.makeup_direction.principles[i % Math.max(1, r.makeup_direction.principles.length)] || "Rapikan detail secara ringan.")}</p></div></div>`).join("")}</div>`)}
      ${softCard(`<div class="info-card hijab-color-row" style="padding:11px;height:220px;overflow:hidden;"><h3 style="font-size:16px;">Palet Warna Aman</h3><div class="chip-row" style="justify-content:center;">${chips(safeMakeupColors, 10)}</div></div>`)}
    </div>
    <div class="quote-bar" style="margin-top:10px;padding:7px 14px;font-size:12px;">Inti ingatan: rapi di alis, blush di tempat yang tepat, dan bibir natural = wajahmu sudah bersinar.</div>
  `);
}

function renderHijabStyling(r: ReportData, images: PDFImages): string {
  if (!r.hijab_styling.relevant) return renderHairStyling(r, images);

  const defaultStyles = [
    "Cotton Instant Hijab", "Neck Wrap Square Hijab", "Chest-Covering Square Hijab", "Tencel Pashmina",
    "French Khimar", "Malay Drapery", "Tucked-In Hijab", "Silk Pashmina", "Soft-Pad Layered Khimar", "Flowy Chiffon Pashmina",
  ];
  const goodEx = r.hijab_styling.good_examples || [];
  const avoidEx = r.hijab_styling.avoid_examples || [];
  const styles = defaultStyles.map((def, i) => {
    if (i < 4 && goodEx[i]) return goodEx[i].split(" dengan ")[0].replace(/^Hijab\s+/i, "");
    if (i >= 7 && avoidEx[i - 7]) return avoidEx[i - 7].split(" dengan ")[0].replace(/^Hijab\s+/i, "");
    return def;
  });
  const points = r.hijab_styling.principles.length ? r.hijab_styling.principles : r.style_map.styling_focus;
  return pageWrap(5, `
    <h1 class="display rose" style="font-size:47px;">${r.hijab_styling.relevant ? "Hijab Styling" : "Hair Styling"}</h1>
    <div class="subhead" style="font-family:Inter,Arial,sans-serif;font-size:15px;color:#5b5355;margin-top:4px;">Panduan Bingkai Wajah, Volume, Drape, dan Warna Hijab</div>
    <div class="shopping-summary" style="margin-top:12px;">${metricStrip(r)}</div>
    <div class="hijab-rule"><span></span><b>10 Gaya Hijab untuk Wajahmu</b><span></span></div>
    <div class="hijab-grid">
      <div class="side-label">BEST<br>FOR YOU<br><br><span style="font-family:Inter;font-size:10px;font-weight:600;">Paling menonjolkan kelembutan wajah dan memberi efek rapi & segar.</span></div>
      ${styles.slice(0, 4).map((name, i) => hijabCard(name, i, imageAt(images.colorDraping, i, images.userPhoto), points[i % Math.max(1, points.length)] || "Framing wajah lembut natural.")).join("")}
    </div>
    <div class="hijab-grid second">
      <div class="side-label sage">NEUTRAL /<br>STILL WORKS<br><br><span style="font-family:Inter;font-size:10px;font-weight:600;">Aman dipakai, efek framing tidak sekuat pilihan di atas.</span></div>
      ${styles.slice(4, 7).map((name, i) => hijabCard(name, i + 4, imageAt(images.colorDraping, i + 4, images.userPhoto), points[(i + 1) % Math.max(1, points.length)] || "Drape ringan dan rapi.")).join("")}
    </div>
    <div class="hijab-grid second" style="grid-template-columns:104px repeat(3,1fr);">
      <div class="side-label">AVOID /<br>LESS<br>RECOMMENDED<br><br><span style="font-family:Inter;font-size:9.2px;font-weight:600;">Cenderung menambah volume dan membuat wajah kurang segar.</span></div>
      ${styles.slice(7, 10).map((name, i) => hijabCard(name, i + 7, imageAt(images.colorDraping, i + 7, images.userPhoto), r.hijab_styling.avoid_examples[i] || r.hijab_styling.avoid_colors[i] || "Kurang ideal untuk daily look.")).join("")}
    </div>
    <div class="hijab-rule" style="margin-top:10px;"><span></span><b>Warna Hijab di Area Wajah</b><span></span></div>
    <div class="hijab-color-row" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
      ${softCard(`<div style="padding:9px;"><div class="label">Best / Most Brightening</div><div class="chip-row" style="margin-top:8px;justify-content:center;">${chips(r.hijab_styling.near_face_colors.length ? r.hijab_styling.near_face_colors : r.color_direction.best_colors, 6)}</div></div>`)}
      ${softCard(`<div style="padding:9px;"><div class="label" style="color:#6f825e;">Neutral / Safe</div><div class="chip-row" style="margin-top:8px;justify-content:center;">${chips(r.hijab_styling.safe_colors.length ? r.hijab_styling.safe_colors : r.color_direction.safe_neutrals, 5)}</div></div>`)}
      ${softCard(`<div style="padding:9px;"><div class="label">Avoid / Less Recommended</div><div class="chip-row" style="margin-top:8px;justify-content:center;">${chips(r.hijab_styling.avoid_colors.length ? r.hijab_styling.avoid_colors : r.color_direction.avoid_colors, 5)}</div></div>`)}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:7px;">
      ${softCard(`<div style="padding:8px;overflow:hidden;"><h3 class="serif" style="font-size:15px;">Ringkasan Personal</h3><p style="font-size:8.8px;margin:4px 0 0;">${esc(r.hijab_styling.summary || r.cover_summary.short_quote || "Pilih bahan breathable dan jatuh halus dengan volume minimal di atas kepala.")}</p></div>`)}
      ${softCard(`<div style="padding:8px;overflow:hidden;"><h3 class="serif" style="font-size:15px;">Daily Checklist</h3><div style="font-size:8px;line-height:1.22;margin-top:3px;">&bull; Pinggiran hijab lembut, tidak terlalu ketat.<br>&bull; Gunakan drape ringan di samping.<br>&bull; Warna flattering tetap dekat area wajah.</div></div>`)}
    </div>
  `, "Hijab Styling");
}

function renderHairStyling(r: ReportData, images: PDFImages): string {
  const styles = [
    "Face-framing soft layers", "Curtain bangs ringan", "Soft side part", "Loose natural waves",
    "Half-up clean volume", "Low ponytail rapi", "Sleek tuck behind ears", "Avoid: poni terlalu berat",
    "Avoid: belahan terlalu datar", "Avoid: volume samping berlebihan",
  ];
  const points = cleanList(r.style_map.styling_focus).length ? cleanList(r.style_map.styling_focus) : [
    "Jaga volume lembut di area crown.",
    "Biarkan sisi wajah tetap terbuka agar fitur tidak tenggelam.",
    "Pilih finish natural, bukan terlalu kaku.",
  ];
  const bestColors = cleanList(r.color_direction.best_colors);
  const avoidColors = cleanList(r.color_direction.avoid_colors);

  return pageWrap(5, `
    <h1 class="display rose" style="font-size:47px;">Hair Styling</h1>
    <div class="subhead" style="font-family:Inter,Arial,sans-serif;font-size:15px;color:#5b5355;margin-top:4px;">Panduan framing rambut, volume, belahan, dan warna dekat wajah</div>
    <div class="shopping-summary" style="margin-top:12px;">${metricStrip(r)}</div>
    <div class="hijab-rule"><span></span><b>Hair Direction untuk Wajahmu</b><span></span></div>
    <div class="hijab-grid">
      <div class="side-label">BEST<br>FOR YOU<br><br><span style="font-family:Inter;font-size:10px;font-weight:600;">Framing lembut yang membuka wajah dan membuat fitur terlihat segar.</span></div>
      ${styles.slice(0, 4).map((name, i) => hijabCard(name, i, imageAt(images.colorDraping, i, images.userPhoto), points[i % points.length] || "Framing wajah lembut natural.")).join("")}
    </div>
    <div class="hijab-grid second">
      <div class="side-label sage">NEUTRAL /<br>STILL WORKS<br><br><span style="font-family:Inter;font-size:10px;font-weight:600;">Aman untuk daily look, terutama saat ingin praktis.</span></div>
      ${styles.slice(4, 7).map((name, i) => hijabCard(name, i + 4, imageAt(images.colorDraping, i + 4, images.userPhoto), points[(i + 1) % points.length] || "Volume ringan dan rapi.")).join("")}
    </div>
    <div class="hijab-grid second" style="grid-template-columns:104px repeat(3,1fr);">
      <div class="side-label">AVOID /<br>LESS<br>RECOMMENDED<br><br><span style="font-family:Inter;font-size:9.2px;font-weight:600;">Bisa membuat wajah terlihat lebih berat atau kurang segar.</span></div>
      ${styles.slice(7, 10).map((name, i) => hijabCard(name, i + 7, imageAt(images.colorDraping, i + 7, images.userPhoto), r.style_map.avoid[i] || avoidColors[i] || "Kurang ideal untuk daily look.")).join("")}
    </div>
    <div class="hijab-rule" style="margin-top:10px;"><span></span><b>Warna Dekat Wajah & Hair Accessories</b><span></span></div>
    <div class="hijab-color-row" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
      ${softCard(`<div style="padding:9px;"><div class="label">Best Near-Face Colors</div><div class="chip-row" style="margin-top:8px;justify-content:center;">${chips(bestColors, 6)}</div></div>`)}
      ${softCard(`<div style="padding:9px;"><div class="label" style="color:#6f825e;">Hair Accessories</div><div style="font-size:8.3px;line-height:1.35;margin-top:8px;text-align:center;">Jepit kecil pearl/gold lembut, headband tipis warna netral, atau scrunchie satin kecil.</div></div>`)}
      ${softCard(`<div style="padding:9px;"><div class="label">Avoid Near Face</div><div class="chip-row" style="margin-top:8px;justify-content:center;">${chips(avoidColors, 5)}</div></div>`)}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:7px;">
      ${softCard(`<div style="padding:8px;overflow:hidden;"><h3 class="serif" style="font-size:15px;">Ringkasan Personal</h3><p style="font-size:8.8px;margin:4px 0 0;">${esc(r.cover_summary.short_quote || "Fokus pada framing lembut, volume natural, dan warna dekat wajah yang membuat kulit terlihat segar.")}</p></div>`)}
      ${softCard(`<div style="padding:8px;overflow:hidden;"><h3 class="serif" style="font-size:15px;">Daily Checklist</h3><div style="font-size:8px;line-height:1.22;margin-top:3px;">&bull; Volume crown ringan, bukan tinggi berlebihan.<br>&bull; Sisi wajah tetap terbuka dan rapi.<br>&bull; Aksesori rambut kecil, matte, dan proporsional.</div></div>`)}
    </div>
  `, "Hair Styling");
}

function hijabCard(name: string, index: number, source: string, detail: string): string {
  return `<div class="hijab-card soft-card" style="position:relative;">
    <div class="num">${index + 1}</div>
    <div class="photo-frame">${img(source, "photo", name)}</div>
    <div class="copy"><h4>${esc(name)}</h4><p>${esc(detail || "Framing wajah lembut natural.")}</p><p style="margin-top:5px;"><b>Focus:</b> clean framing</p></div>
  </div>`;
}

function renderAccessoryDirection(r: ReportData, images: PDFImages): string {
  const acc = images.accessoryMockups || [];
  const accentTitle = r.hijab_styling.relevant ? "Hijab Pin / Brooch" : "Hair Clip / Headband";
  const accentGood = r.hijab_styling.relevant
    ? ["Peniti kecil di bawah dagu untuk rapikan drape.", "Bros kecil di bahu (sisi kiri) sebagai aksen lembut.", "Material: metal halus / mutiara kecil.", "Warna netral / gold lembut."]
    : ["Jepit kecil pearl/gold lembut untuk sisi rambut.", "Headband tipis warna netral untuk framing rapi.", "Scrunchie satin kecil untuk low ponytail.", "Warna netral / gold lembut."];
  const accentAvoid = r.hijab_styling.relevant
    ? ["Bros terlalu besar & berkilau berlebihan.", "Penempatan di depan dagu mengganggu alur hijab."]
    : ["Jepit terlalu besar dan mengkilap berlebihan.", "Headband terlalu tebal membuat area wajah terasa berat."];
  const cards = [
    ["Bulat Lembut", "Bentuk bulat lembut menyeimbangkan wajah.", "Bingkai tipis/transparan menjaga kesan ringan."],
    ["Persegi Soft", "Sudut tumpul memberi struktur halus.", "Taupe/bening hangat menyatu dengan undertone."],
    ["Round Metal Tipis", "Metal tipis memberi kesan elegan dan bersih.", "Ideal untuk tampilan minimal & rapi."],
  ];
  return pageWrap(6, `
    <div style="display:grid;grid-template-columns:1fr 330px;gap:24px;align-items:start;">
      <div>
        <h1 class="display" style="font-size:46px;">Aksesori & Kacamata</h1>
        <div class="subhead">Sentuhan kecil, dampak besar.</div>
        <p class="body-copy" style="font-size:13px;line-height:1.45;margin-top:12px;">Rekomendasi aksesori yang selaras dengan karakter ${esc(r.archetype)} - praktis, ringan, dan mudah dipakai sehari-hari.</p>
      </div>
      ${softCard(`<div style="padding:14px;"><div style="display:flex;gap:12px;"><div class="round-ico">${icon("heart")}</div><div><h3 class="serif rose" style="font-size:20px;">Prinsip Utama</h3>${bulletList(r.finishing_pieces.tips.length ? r.finishing_pieces.tips : ["Proporsi seimbang: aksesori mendukung, bukan mendominasi.", "Warna selaras: gold lembut & nuansa warm.", "Nyaman & ringan dipakai dari pagi sampai malam."], 3)}</div></div></div>`)}
    </div>
    <div class="hijab-rule"><span></span><b>Kacamata: Rekomendasi</b><span></span></div>
    <div class="glasses-grid">
      ${cards.map((c, i) => `<div class="accessory-card soft-card"><div class="photo-frame">${img(imageAt(acc, i, images.userPhoto), "photo", c[0])}</div><h3>${esc(c[0])}</h3><div class="copy">${bulletList([c[1], c[2], "Ukuran medium pas untuk aktivitas sehari-hari."], 3)}</div></div>`).join("")}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;">
      <div>
        <div class="hijab-rule" style="margin:0 0 8px;"><span></span><b>Kacamata: Kurang Disarankan</b><span></span></div>
        <div class="mini-grid" style="grid-template-columns:repeat(3,1fr);">
          ${["Bingkai Tebal", "Kotak Sempit", "Oversize Gelap"].map((name, i) => `<div class="accessory-card soft-card"><div class="photo-frame" style="height:76px;">${img(imageAt(acc, i + 3, images.userPhoto), "photo", name)}</div><h3 style="font-size:11px;">${esc(name)}</h3><div class="copy">${bulletList(i === 0 ? ["Terlalu tebal menutupi ekspresi mata.", "Memberi kesan berat dan kurang seimbang."] : i === 1 ? ["Terlalu sempit membuat wajah terlihat lebih lebar.", "Kurang nyaman untuk pemakaian lama."] : ["Terlalu besar & gelap mendominasi wajah.", "Kurang selaras dengan karakter hangat kamu."], 2)}</div></div>`).join("")}
        </div>
      </div>
      <div>
        <div class="hijab-rule" style="margin:0 0 8px;"><span></span><b>Aksesori Wajah & Leher</b><span></span></div>
        <div class="mini-grid">
          ${["Disarankan", "Kurang Disarankan"].map((name, i) => `<div class="accessory-card soft-card"><div class="photo-frame" style="height:76px;">${img(imageAt(acc, i + 6, images.userPhoto), "photo", name)}</div><h3 style="font-size:11px;">${esc(name)}</h3><div class="copy">${bulletList(i === 0 ? ["Anting kecil/medium (stud, drop kecil, atau hoop tipis).", "Kalung rantai halus dengan liontin kecil.", "Warna: gold lembut, champagne, atau rose gold.", "Skala kecil-sedang untuk tampilan ringan & elegan."] : ["Anting besar & berat menarik perhatian berlebihan.", "Warna terlalu kontras terlihat kurang menyatu.", "Aksesori terlalu ramai mengurangi kesan rapi."], 4)}</div></div>`).join("")}
        </div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px;">
      <div>
        <div class="hijab-rule" style="margin:0 0 8px;"><span></span><b>${accentTitle}</b><span></span></div>
        <div class="mini-grid">
          ${["Disarankan", "Kurang Disarankan"].map((name, i) => `<div class="accessory-card soft-card"><div class="photo-frame" style="height:76px;">${img(imageAt(acc, i + 8, images.userPhoto), "photo", name)}</div><h3 style="font-size:11px;">${esc(name)}</h3><div class="copy">${bulletList(i === 0 ? accentGood : accentAvoid, 4)}</div></div>`).join("")}
        </div>
      </div>
      <div>
        <div class="hijab-rule" style="margin:0 0 8px;"><span></span><b>Jam Tangan & Cincin</b><span></span></div>
        <div class="mini-grid">
          ${["Disarankan", "Kurang Disarankan"].map((name, i) => `<div class="accessory-card soft-card"><div class="photo-frame" style="height:76px;">${img(imageAt(acc, i + 10, images.userPhoto), "photo", name)}</div><h3 style="font-size:11px;">${esc(name)}</h3><div class="copy">${bulletList(i === 0 ? ["Jam tangan kecil-medium dengan strap metal/kulit.", "Cincin tipis atau stack ring minimalis.", "Warna metal hangat selaras dengan tone kulit."] : ["Jam terlalu besar terlihat berat di pergelangan.", "Cincin tebal & banyak membuat tampilan penuh."], 4)}</div></div>`).join("")}
        </div>
      </div>
    </div>
    <div class="quote-bar" style="margin-top:8px;padding:8px 14px;font-size:12px;">${icon("heart")} Aksesori yang ringan, warna hangat, dan proporsional akan menonjolkan senyum & karakter ramah kamu—tanpa perlu berlebihan.</div>
  `, `${r.user_name} | ${r.archetype}`);
}

function renderCasualWardrobe(r: ReportData, images: PDFImages): string {
  const looks = r.casual_wardrobe.looks.slice(0, 6);
  return pageWrap(7, `
    <div style="display:grid;grid-template-columns:220px 1fr;gap:30px;align-items:end;">
      <h1 class="display" style="font-size:49px;">Casual<br>Wardrobe</h1>
      <div><div class="subhead" style="font-family:Inter;font-size:19px;">6 Ide Gaya Kasual Sehari-hari</div><p class="body-copy" style="margin-top:10px;font-size:13px;line-height:1.45;">Gaya simpel, nyaman, dan mudah dipadupadankan untuk rutinitas harianmu. Semua look menjaga kesan rapi, hangat, dan effortless.</p></div>
    </div>
    <div style="border-top:1.4px solid var(--line);margin:15px 0 15px;"></div>
    <div class="wardrobe-grid">
      ${looks.map((look, i) => wardrobeCard(look.name, i, imageAt(images.outfitMockups, i, images.userPhoto), [
        `Cocok untuk: ${look.occasion}`,
        `Item: ${look.key_items.join(", ")}`,
        `Warna: ${look.colors.join(", ")}`,
        `Silhouette: ${look.silhouette}`,
      ])).join("")}
    </div>
    <div class="metric-strip shopping-summary" style="margin-top:10px;">
      ${["Mainkan Layering", "Jaga Proporsi", "Aksesori Minimalis", "Ingat"].map((title, i) => `<div>${icon(i === 3 ? "star" : "check")}<b>${title}</b><span>${esc(r.casual_wardrobe.principles[i] || ["Tambahkan outer ringan.", "Padukan atasan longgar dengan bawahan lurus.", "Tas netral & jam sederhana cukup.", "Konsistensi warna netral memudahkan mix & match."][i])}</span></div>`).join("")}
    </div>
  `);
}

function wardrobeCard(title: string, index: number, source: string, items: string[]): string {
  const icons = ["target", "shirt", "palette", "person"];
  return `<div class="wardrobe-card soft-card" style="position:relative;">
    <div class="num">${String(index + 1).padStart(2, "0")}</div>
    <div class="photo-frame">${img(source, "photo", title)}</div>
    <div class="copy"><h3>${esc(title)}</h3>${items.map((item, i) => `<p style="display:flex;gap:4px;align-items:start;"><span style="flex:0 0 14px;color:var(--rose);">${icon(icons[i] || "star")}</span><span>${esc(item)}</span></p>`).join("")}</div>
  </div>`;
}

function renderFormalWardrobe(r: ReportData, images: PDFImages): string {
  const looks = r.formal_wardrobe.looks.slice(0, 6);
  return pageWrap(8, `
    <div style="display:grid;grid-template-columns:1fr 270px;gap:34px;">
      <div>
        <h1 class="display" style="font-size:50px;">Formal Wardrobe</h1>
        <div class="label" style="font-size:13px;margin-top:11px;color:#2e2829;">Smart, Professional, & Sempurna untuk Acara Penting</div>
        <p class="body-copy" style="font-size:13px;line-height:1.45;margin-top:12px;">Pilihan outfit formal yang rapi, nyaman, dan mudah dipadukan. Fokus pada siluet bersih, warna netral hangat, dan detail minimal.</p>
      </div>
      ${softCard(`<div style="padding:14px;"><h3 class="serif rose" style="font-size:20px;">Tujuan Gaya</h3>${bulletList(r.formal_wardrobe.occasions.length ? r.formal_wardrobe.occasions : ["Terlihat profesional & rapi", "Mudah dipadukan", "Nyaman seharian", "Meningkatkan percaya diri"], 4)}</div>`)}
    </div>
    <div class="hijab-rule"><span></span><b>Prinsip Kunci</b><span></span></div>
    <div class="metric-strip shopping-summary">
      ${["Siluet Bersih", "Warna Hangat Netral", "Bahan Berkualitas", "Detail Minimal"].map((title, i) => `<div>${icon(["shirt","palette","star","bag"][i])}<b>${title}</b><span>${esc(r.formal_wardrobe.principles[i] || ["Potongan tailored atau lurus.", "Beige, taupe, mocha, navy, ivory.", "Pilih bahan jatuh dan nyaman.", "Aksesori simpel memberi sentuhan profesional."][i])}</span></div>`).join("")}
    </div>
    <div class="hijab-rule" style="margin-top:12px;"><span></span><b>6 Look Formal Favorit</b><span></span></div>
    <div class="formal-grid">
      ${looks.map((look, i) => `<div class="formal-card" style="position:relative;">
        <div class="num">${String(i + 1).padStart(2, "0")}</div>
        <div class="photo-frame">${img(imageAt(images.formalOutfitMockups, i, images.userPhoto), "photo", look.name)}</div>
        <h3>${esc(look.name)}</h3>
        <ul>${look.items.slice(0, 5).map((it) => `<li>${esc(it.value)}</li>`).join("")}</ul>
        <p><b>Kesan:</b> ${esc(look.impression || "Profesional & percaya diri")}</p>
      </div>`).join("")}
    </div>
    <div class="metric-strip shopping-summary" style="margin-top:10px;">
      ${r.formal_wardrobe.tips.slice(0, 4).map((tip) => `<div>${icon("check")}<b>Tips</b><span>${esc(tip)}</span></div>`).join("")}
    </div>
  `, `Laporan Gaya Premium - ${r.user_name}`);
}

function renderFinishingPieces(r: ReportData, images: PDFImages): string {
  const categories = r.finishing_pieces.categories.slice(0, 8).map((cat) => (
    !r.hijab_styling.relevant && /hijab/i.test(cat.name)
      ? {
        ...cat,
        name: "Hair Accessories",
        subtitle: "Bentuk & Warna",
        recommendations: ["Jepit kecil pearl atau gold lembut", "Headband tipis warna netral", "Scrunchie satin kecil untuk low ponytail"],
        avoid: "Hindari: aksesori rambut terlalu besar, glossy, atau terlalu ramai.",
      }
      : cat
  ));
  const starter = r.finishing_pieces.starter_pack.slice(0, 7).map((item) => (
    !r.hijab_styling.relevant && /hijab/i.test(item.item)
      ? { item: "Hair Clip", detail: "Pearl / Gold Kecil" }
      : item
  ));
  const bestColors = r.finishing_pieces.best_colors || r.color_direction.best_colors || [];
  return pageWrap(9, `
    <div style="display:grid;grid-template-columns:1fr 346px;gap:26px;align-items:start;">
      <div>
        <h1 class="display" style="font-size:50px;">Finishing Pieces</h1>
        <div class="label" style="font-size:17px;margin-top:10px;">Detail kecil, impact besar</div>
        <p class="body-copy" style="font-size:13px;line-height:1.45;margin-top:12px;">Aksesori yang tepat melengkapi look-mu: fungsional, mudah dipakai, dan selaras dengan ${esc(r.archetype)}.</p>
      </div>
      <div class="identity-card soft-card">
        <div class="copy">
          <div class="label" style="background:var(--rose);color:white;border-radius:999px;padding:6px 14px;display:inline-block;font-size:10px;">Identitas Gaya</div>
          <h3 class="serif" style="font-size:20px;margin-top:9px;">${esc(r.archetype)}</h3>
          <p style="font-size:10px;margin:5px 0 0;">Skor saat ini <span class="rose" style="font-size:14px;font-weight:800;">${scoreDisplay(r.current_score)} / 10</span></p>
          <p style="font-size:10px;margin:3px 0 0;">Potensi ✨ <span class="rose" style="font-size:14px;font-weight:800;">${scoreDisplay(r.potential_score)} / 10</span></p>
        </div>
        <div class="photo-frame">${img(images.userPhoto, "photo", "Identitas gaya")}</div>
      </div>
    </div>
    <div class="finish-grid">
      ${categories.slice(0, 6).map((cat, i) => finishCard(cat.name, i, cat.recommendations, cat.avoid, bestColors)).join("")}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 220px;gap:8px;margin-top:8px;">
      ${categories.slice(6, 8).map((cat, i) => finishCard(cat.name, i + 6, cat.recommendations, cat.avoid, bestColors)).join("")}
      <div class="soft-card" style="padding:10px;overflow:hidden;">
        <h3 class="serif" style="font-size:14px;margin-bottom:6px;border-bottom:1px solid var(--line-soft);padding-bottom:5px;">Contoh Finishing Look</h3>
        ${(r.finishing_pieces.finishing_notes.length ? r.finishing_pieces.finishing_notes : ["Pin kecil di area bahu", "Jam minimal nuansa hangat", "Tas struktur lembut", "Belt senada untuk siluet lebih rapi", "Perhiasan tipis & elegan", "Warna lembut selaras palet warm neutral"]).slice(0, 6).map((note) => `<div style="display:flex;gap:6px;align-items:center;margin:3px 0;font-size:8.5px;">${icon("check")}<span>${esc(note)}</span></div>`).join("")}
      </div>
    </div>
    <div class="starter-set soft-card">
      <div class="section-band" style="border-radius:9px 9px 0 0;text-align:center;padding:5px;font-size:15px;">Easy Starter Set - 7 Item, Banyak Look</div>
      <div class="items">
        ${starter.map((item, i) => `<div><i></i><b>${i + 1}</b><br>${esc(item.item)}<br><small>${esc(item.detail || "")}</small></div>`).join("")}
      </div>
    </div>
    <div style="text-align:center;margin-top:6px;font-family:'Playfair Display',serif;font-size:13px;">❤️ Utamakan kualitas, bukan kuantitas. Aksesori yang kamu nyaman pakai setiap hari akan jadi signature-mu.</div>
  `);
}

function finishCard(name: string, index: number, recommendations: string[], avoid: string, colors: string[] = []): string {
  const cardColors = cleanList(colors).slice(index % 4, (index % 4) + 4);
  const swatches = (cardColors.length ? cardColors : cleanList(colors).slice(0, 4));
  return `<div class="finish-card soft-card">
    <div class="copy">
      <h3><span class="idx">${String(index + 1).padStart(2, "0")}</span>${esc(name)}</h3>
      <b>Bentuk & Material</b>
      ${bulletList(recommendations, 2)}
      <b>Warna Rekomendasi</b>
      <div style="display:flex;gap:5px;margin:4px 0 6px;">${swatches.map((c) => `<i style="display:block;width:18px;height:18px;border-radius:50%;background:${hexFor(c)};border:1px solid rgba(0,0,0,.1);"></i>`).join("")}</div>
      <b>Hindari</b>
      <p style="margin:4px 0 0;">${esc(avoid || "Detail terlalu mencolok.")}</p>
    </div>
  </div>`;
}

function renderShoppingList(r: ReportData, images: PDFImages): string {
  const groomingTitle = r.hijab_styling.relevant ? "4. Grooming & Hijab Styling" : "4. Grooming & Hair Styling";
  const groomingRows = r.hijab_styling.relevant
    ? padForRender(r.shopping_list.hijab_items, 4, r.shopping_list.hijab_items[0] || {
      item: "Hijab styling basic",
      material: "voal / satin matte",
      colors: cleanList(r.color_direction.best_colors).slice(0, 3),
      why_good: "Membingkai wajah dengan warna yang selaras.",
      avoid: "Bahan terlalu kaku atau warna terlalu kontras.",
    }).slice(0, 4)
    : [
      { item: "Hair framing", material: "layer ringan / curtain bang soft", colors: cleanList(r.color_direction.best_colors).slice(0, 3), why_good: "Membuka area wajah dan menjaga fitur tetap jadi fokus.", avoid: "Poni terlalu berat atau menutup mata." },
      { item: "Hair accessory", material: "pearl clip / slim headband / satin scrunchie", colors: cleanList(r.color_direction.safe_neutrals).slice(0, 3), why_good: "Menambah detail kecil tanpa membuat wajah terasa penuh.", avoid: "Aksesori rambut terlalu besar dan mengkilap." },
      { item: "Hair finish", material: "soft natural wave / low ponytail rapi", colors: cleanList(r.color_direction.best_colors).slice(0, 3), why_good: "Memberi kesan effortless dan tetap polished.", avoid: "Volume samping berlebihan atau terlalu flat." },
      { item: "Near-face color", material: "atasan, collar, scarf kecil, atau outer dekat wajah", colors: cleanList(r.color_direction.best_colors).slice(0, 3), why_good: "Warna dekat wajah membuat kulit terlihat lebih segar.", avoid: cleanList(r.color_direction.avoid_colors).slice(0, 2).join(", ") || "Warna terlalu kontras." },
    ];
  const makeupRows = [
    ["Alis", "Pensil alis cokelat muda, spoolie", "Bingkai wajah natural dan lembut", r.makeup_direction.avoid[0] || "Warna abu-abu gelap atau hitam pekat"],
    ["Mata", "Eyeshadow cokelat muda, shimmer champagne, eyeliner cokelat", "Memberi dimensi halus tanpa terlihat berlebihan", r.makeup_direction.avoid[1] || "Warna neon atau glitter terlalu mencolok"],
    ["Wajah", "Blush peach, bronzer natural, highlighter champagne", "Wajah tampak segar, hangat, dan sehat", r.makeup_direction.avoid[2] || "Bronzer terlalu orange"],
    ["Bibir", "Lip tint atau lipstick nude pink, peach, rosewood", "Warna natural menyatu dengan tone kulit", "Merah terang atau ungu tua"],
  ];
  const tips = padForRender(r.shopping_list.tips, 4, "Beli bertahap sesuai kebutuhan.");
  return pageWrap(10, `
    <div class="shopping-hero">
      <div>
        <h1 class="display" style="font-size:54px;">Shopping List</h1>
        <div class="subhead">Ringkasan Belanja Cerdas sesuai arahan gaya kamu.</div>
        <p class="body-copy">${esc(clampText(r.shopping_list.summary, "Daftar ini merangkum item kunci dari seluruh rekomendasi agar mudah diprioritaskan dan dicocokkan.", 160))}</p>
      </div>
      <div class="photo-frame">${img(images.userPhoto, "photo", "Shopping list photo")}</div>
    </div>
    <div class="shopping-summary">${metricStrip(r)}</div>
    ${shoppingSection("1. Pakaian", ["Item", "Warna / Bahan / Bentuk Pilihan", "Alasan Masuk List", "Catatan Hindari"], r.shopping_list.clothing.slice(0, 4).map((item) => [
      [item.item],
      [item.colors.join(", "), `Bahan/Bentuk: ${item.material}, ${item.cut}`],
      [item.why_good],
      [item.avoid],
    ]))}
    ${shoppingSection("2. Tas, Sepatu & Ikat Pinggang", ["Item", "Warna / Bahan / Bentuk Pilihan", "Alasan Masuk List", "Catatan Hindari"], r.shopping_list.shoes_bags.slice(0, 3).map((item) => [
      [item.item],
      [item.shape, `Warna/Bahan: ${item.colors.join(", ")}, ${item.material}`],
      [item.why_good],
      [item.avoid],
    ]))}
    ${shoppingSection("3. Aksesori", ["Item", "Warna / Bahan / Bentuk Pilihan", "Alasan Masuk List", "Catatan Hindari"], r.shopping_list.accessories.slice(0, 2).map((item) => [
      [item.item],
      [item.shape, `Warna/Bahan: ${item.colors.join(", ")}, ${item.material}`],
      [item.why_good],
      ["Ukuran terlalu besar atau terlalu ramai."],
    ]))}
    ${shoppingSection(groomingTitle, ["Item", "Warna / Bahan / Bentuk Pilihan", "Alasan Masuk List", "Catatan Hindari"], groomingRows.map((item) => [
      [item.item],
      [`Warna: ${item.colors.join(", ")}`, `Bahan: ${item.material}`],
      [item.why_good],
      [item.avoid],
    ]))}
    ${shoppingSection("5. Makeup - Everyday Look", ["Item", "Warna / Bahan / Bentuk Pilihan", "Alasan Masuk List", "Catatan Hindari"], makeupRows.map((row) => row.map((cell) => [cell])))}
    <div class="shopping-tips">
      <b>Tips Belanja Cerdas</b>
      ${tips.slice(0, 4).map((tip) => `<span>${icon("check")} ${esc(tip || "Belanja bertahap.")}</span>`).join("")}
    </div>
    <div style="text-align:center;margin-top:7px;font-family:'Playfair Display',serif;font-size:14px;color:#6a5556;">Belanja yang tepat membuat styling lebih mudah dan hasilnya lebih maksimal.</div>
  `);
}

function shoppingSection(title: string, headers: string[], rows: string[][][]): string {
  return `<div class="shopping-section">
    <div class="section-band">${esc(title)}</div>
    <table class="dense-table">
      <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${shoppingCell(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  </div>`;
}

function shoppingCell(lines: string[]): string {
  return lines
    .filter(Boolean)
    .slice(0, 2)
    .map((line) => esc(line))
    .join("<br>");
}

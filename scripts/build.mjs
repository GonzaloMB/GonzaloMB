// Renders the README header (assets/header-*.svg) in both GitHub themes.
// Edit the text below and run: node scripts/build.mjs

import { writeFileSync } from "node:fs";
import { caps, esc, measure, sheet, style, svg, themes } from "./sheet.mjs";

const greeting = "Hi, I’m Gonzalo.";
const line = "I write engineering notes, drawn like blueprints.";
const sheetNo = "GMB-000"; // the blog's notes are GMB-001 onwards

const W = 1200;
const H = 300;
const INNER = 36;

function header(t) {
  const x = 84;
  const nameSize = 64;
  const cursorX = x + measure(greeting, nameSize, -0.015) + 10;

  // graphic scale, bottom right: four alternating 50px segments
  const scale = Array.from({ length: 4 }, (_, i) => {
    const sx = 924 + i * 50;
    return `<rect x="${sx}" y="214.5" width="50" height="7" fill="${i % 2 ? "none" : t.dim}" stroke="${t.dim}"/>`;
  }).join("\n");
  const ticks = Array.from({ length: 5 }, (_, i) => `<text class="zone" x="${924 + i * 50}" y="240" text-anchor="middle">${i}</text>`).join("\n");

  const body = `${style(
    t,
    ["sans-400", "sans-500", "mono-400", "mono-500"],
    `.cursor{fill:${t.cyan};animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.cursor{animation:none}}`,
  )}
${sheet(t, { w: W, h: H, outer: 16, inner: INNER, zones: true })}
<text class="label" x="${W - INNER - 40}" y="80" text-anchor="end" style="fill:${t.warm}">${caps(sheetNo)}</text>
<text class="sans" x="${x - 3}" y="150" style="font-size:${nameSize}px;font-weight:500;letter-spacing:-.015em">${esc(greeting)}</text>
<rect class="cursor" x="${cursorX}" y="104" width="16" height="48"/>
<text class="sans" x="${x}" y="198" style="font-size:24px;fill:${t.dim}">${esc(line)}</text>
${scale}
${ticks}
<text class="zone" x="1132" y="240">m</text>`;

  return svg(W, H, `${greeting} ${line}`, body);
}

for (const [name, t] of Object.entries(themes)) writeFileSync(new URL(`../assets/header-${name}.svg`, import.meta.url), header(t));
console.log("assets/header-{dark,light}.svg");

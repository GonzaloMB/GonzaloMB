// Renders the README header (assets/ocean-*.svg): jellyfish in ASCII, looping, no text.
// Run: node scripts/build.mjs            (writes both themes)
//      node scripts/build.mjs --print 12 (prints frame 12 to the terminal)

import { writeFileSync } from "node:fs";
import { style } from "./sheet.mjs";

const W = 1200;
const H = 400;
const FONT = 9;
const CW = FONT * 0.6; // Plex Mono advance
const LH = 10;
const COLS = Math.floor(W / CW);
const ROWS = Math.floor((H - 6) / LH);
const PAD_X = (W - COLS * CW) / 2;
const FRAMES = 40;
const LOOP = 4; // seconds
const S = 3; // text is set S times larger inside a 1/S group, so no minimum font size can stretch the grid

const RAMP = " .:-=+*#%@";
const TAU = Math.PI * 2;

// seeded PRNG so every build draws the same sea
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// depth 1 is the front layer, 0 the far one
const jellies = [
  { x: 330, y: 135, r: 105, len: 250, depth: 1, phase: 0 },
  { x: 865, y: 105, r: 62, len: 185, depth: 1, phase: 0.38 },
  { x: 1085, y: 245, r: 40, len: 130, depth: 0, phase: 0.62 },
  { x: 610, y: 265, r: 32, len: 110, depth: 0, phase: 0.17 },
  { x: 105, y: 295, r: 26, len: 90, depth: 0, phase: 0.8 },
  { x: 690, y: 75, r: 19, len: 60, depth: 0, phase: 0.5 },
].map((j) => ({
  ...j,
  tentacles: Array.from({ length: Math.max(5, Math.round(j.r / 9)) }, () => ({
    len: j.len * (0.65 + 0.35 * rand()),
    phase: rand() * TAU,
  })),
}));

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function blank() {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ({ i: 0, ch: " " })));
}

function put(buf, col, row, i, ch) {
  const c = Math.round(col);
  const r = Math.round(row);
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
  const cell = buf[r][c];
  if (i > cell.i) {
    cell.i = i;
    cell.ch = ch ?? RAMP[Math.min(RAMP.length - 1, Math.max(1, Math.round(i * (RAMP.length - 1))))];
  }
}

const toCol = (u) => (u - PAD_X) / CW - 0.5;
const toRow = (v) => v / LH - 0.5;

function jelly(buf, j, t) {
  const ph = TAU * (t + j.phase);
  const pulse = (1 - Math.cos(ph)) / 2; // 0 relaxed, 1 contracted
  const bw = j.r * (1 - 0.15 * pulse);
  const bh = j.r * 0.72 * (1 + 0.16 * pulse);
  const sway = Math.sin(TAU * t + j.phase * 3);
  const cx = j.x + j.r * 0.08 * sway;
  const cy = j.y + j.r * 0.14 * Math.cos(ph - 0.6); // the margin
  const top = (dx) => cy - bh * Math.sqrt(Math.max(0, 1 - dx * dx)); // outer surface of the dome
  const under = (dx) => cy - bh * 0.3 * (1 - dx * dx); // subumbrella, arched up in the middle

  // bell: bright outline and margin, translucent inside with radial canals and four gonads
  for (let r = Math.max(0, Math.floor(toRow(cy - bh)) - 1); r <= Math.min(ROWS - 1, Math.ceil(toRow(cy)) + 1); r++) {
    for (let c = Math.max(0, Math.floor(toCol(cx - bw))); c <= Math.min(COLS - 1, Math.ceil(toCol(cx + bw))); c++) {
      const u = PAD_X + (c + 0.5) * CW;
      const v = (r + 0.5) * LH;
      const dx = (u - cx) / bw;
      if (Math.abs(dx) > 1) continue;
      const yt = top(dx);
      const yb = under(dx);
      if (v < yt - LH * 0.4 || v > yb + LH * 0.3) continue;
      const fromTop = (v - yt) / LH;
      const fromUnder = (yb - v) / LH;
      const ang = Math.atan2(dx, (cy - v) / bh);
      const canals = 0.5 + 0.5 * Math.cos(ang * 8);
      const d = Math.hypot(dx, (cy - v) / bh);
      const gonads = Math.exp(-(((d - 0.42) / 0.13) ** 2)) * (0.5 + 0.5 * Math.cos(ang * 4));
      const i = Math.max(
        0.82 * (1 - smooth(0, 1.4, fromTop)),
        0.7 * smooth(0.82, 1, Math.abs(dx)),
        0.42 * (1 - smooth(0, 1.1, fromUnder)),
        0.12 + 0.16 * canals * d + 0.42 * gonads,
      );
      put(buf, c, r, i);
    }
  }

  // marginal tentacles: long thin lines that trail the swim; the glyph follows the slope
  j.tentacles.forEach((tt, k) => {
    const n = j.tentacles.length;
    const dx0 = -0.94 + (1.88 * k) / (n - 1);
    const x0 = cx + bw * dx0;
    const y0 = under(dx0) + 2;
    const len = tt.len * (1 - 0.1 * pulse);
    let prev = null;
    for (let s = 0; s <= len; s += LH / 4) {
      const f = s / len;
      const x =
        x0 +
        j.r * 0.24 * f ** 1.2 * Math.sin((s / (j.r * 1.5)) * TAU - ph + tt.phase) -
        j.r * 0.16 * f * Math.sin(TAU * t + j.phase * 3 - f * 2.2) -
        dx0 * j.r * 0.14 * pulse * f;
      const y = y0 + s;
      if (prev) {
        const slope = (x - prev[0]) / CW / ((y - prev[1]) / LH);
        const ch = f > 0.85 ? (f > 0.94 ? "." : ":") : Math.abs(slope) < 0.3 ? "|" : Math.abs(slope) > 1.6 ? "-" : slope > 0 ? "\\" : "/";
        put(buf, toCol(x), toRow(y), 0.5 * (1 - f) + 0.18, ch);
      }
      prev = [x, y];
    }
  });

  // oral arms: frilly ribbons hanging from the middle of the bell
  for (let a = 0; a < 4; a++) {
    const x0 = cx + bw * (-0.24 + 0.16 * a);
    const len = j.len * (0.48 + 0.07 * a) * (1 - 0.1 * pulse);
    for (let s = 0; s <= len; s += LH / 3) {
      const f = s / len;
      const x = x0 + j.r * 0.14 * Math.sin((s / (j.r * 0.7)) * TAU - ph * 2 + a * 1.7) * (0.3 + f);
      const y = under(0) + 3 + s;
      const width = (j.r * 0.08 * (1 - f) + CW * 0.5) * (0.65 + 0.35 * Math.sin(s / 6 + a));
      for (let o = -width; o <= width; o += CW) put(buf, toCol(x + o), toRow(y), (0.72 - 0.5 * f) * (1 - (0.45 * Math.abs(o)) / (width + 1)));
    }
  }
}

// the surface seen from below: one line, its glyph picked by where the wave sits inside the cell
const WAVE = ["¯", "~", "-", "_"];
function surface(buf, t) {
  for (let c = 0; c < COLS; c++) {
    const h = 1.2 + 0.75 * Math.sin(c * 0.07 - TAU * t) + 0.3 * Math.sin(c * 0.19 + TAU * t * 2);
    const row = Math.floor(h);
    put(buf, c, row, 0.6, WAVE[Math.min(3, Math.floor((h - row) * 4))]);
  }
}

function frame(t, depth) {
  const buf = blank();
  if (depth === 1) surface(buf, t);
  for (const j of jellies) if (j.depth === depth) jelly(buf, j, t);
  return buf;
}

// rows as text runs; long gaps become separate runs so empty water costs nothing
function runs(buf) {
  const out = [];
  buf.forEach((row, r) => {
    const line = row.map((c) => c.ch).join("");
    for (const m of line.matchAll(/\S(?:[^\n]*?\S)?(?= {8,}|$)/g)) {
      const text = m[0];
      out.push(`<text x="${((PAD_X + m.index * CW) * S).toFixed(1)}" y="${((r + 1) * LH - 1) * S}">${text}</text>`);
    }
  });
  return out.join("");
}

const themes = {
  dark: { top: "#0b2748", bottom: "#030c1a", ink: ["#e6f4ff", "#7cc4ff", "#9d8cff"], far: "#3f6896", snow: "#9db4d3" },
  light: { top: "#f5f8fc", bottom: "#dfe9f5", ink: ["#0b2748", "#1d6fc2", "#5b4bb7"], far: "#9fb5d0", snow: "#45607f" },
};

function snow(t) {
  seed = 11;
  const flakes = Array.from({ length: 170 }, () => ({
    x: PAD_X + rand() * COLS * CW,
    y: rand() * H,
    ch: ".'·.,·"[Math.floor(rand() * 6)],
    g: Math.floor(rand() * 3),
  }));
  const group = (g, dy) =>
    flakes
      .filter((f) => f.g === g)
      .map((f) => `<text x="${(f.x * S).toFixed(1)}" y="${((f.y + dy) * S).toFixed(1)}">${f.ch}</text>`)
      .join("");
  return [0, 1, 2]
    .map((g) => `<g class="tw" style="animation-delay:-${g * 1.7}s">${group(g, 0)}${group(g, H)}</g>`)
    .join("");
}

function ocean(t) {
  const frames = Array.from({ length: FRAMES }, (_, k) => {
    const time = k / FRAMES;
    return `<g class="f" style="animation-delay:${((k * LOOP) / FRAMES).toFixed(2)}s"><g class="far">${runs(frame(time, 0))}</g>${runs(frame(time, 1))}</g>`;
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xml:space="preserve" role="img" aria-label="Jellyfish drifting under the surface, drawn in ASCII">
<title>Jellyfish drifting under the surface, drawn in ASCII</title>
${style(
    { ink: "url(#ink)", faint: t.snow, dim: t.snow },
    ["mono-400"],
    `text{font-size:${FONT * S}px;white-space:pre}
.f{opacity:0;animation:show ${LOOP}s steps(1,end) infinite}
@keyframes show{0%{opacity:1}${(100 / FRAMES).toFixed(3)}%,100%{opacity:0}}
.snow{animation:drift 70s linear infinite}
.snow text{fill:${t.snow}}
.far text{fill:${t.far}}
@keyframes drift{to{transform:translateY(-${H * S}px)}}
.tw{animation:tw 5s ease-in-out infinite alternate}
@keyframes tw{from{opacity:.15}to{opacity:.6}}
@media (prefers-reduced-motion:reduce){.f,.snow,.tw{animation:none}.f:first-of-type{opacity:1}}`,
  )}
<defs>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.top}"/><stop offset="1" stop-color="${t.bottom}"/></linearGradient>
<linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H * S}"><stop offset="0" stop-color="${t.ink[0]}"/><stop offset=".45" stop-color="${t.ink[1]}"/><stop offset="1" stop-color="${t.ink[2]}"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sea)"/>
<g transform="scale(${1 / S})">
<g class="snow">${snow(t)}</g>
<g>
${frames}
</g>
</g>
</svg>
`;
}

const i = process.argv.indexOf("--print");
if (i > 0) {
  const k = Number(process.argv[i + 1] ?? 0);
  const far = frame(k / FRAMES, 0);
  const near = frame(k / FRAMES, 1);
  console.log(near.map((row, r) => row.map((c, x) => (c.ch !== " " ? c.ch : far[r][x].ch)).join("").trimEnd()).join("\n"));
} else {
  for (const [name, t] of Object.entries(themes)) writeFileSync(new URL(`../assets/ocean-${name}.svg`, import.meta.url), ocean(t));
  console.log(`assets/ocean-{dark,light}.svg · ${COLS}×${ROWS} cells · ${FRAMES} frames`);
}

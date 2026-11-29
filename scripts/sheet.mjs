// Shared drawing kit for the README sheets: themes, embedded fonts, paper and frame.
// Fonts: IBM Plex (SIL OFL, fonts/OFL.txt), subset to Latin so every sheet renders the same everywhere.

import { readFileSync } from "node:fs";

const here = (p) => new URL(p, import.meta.url);

// Prussian-blue blueprint for dark mode, whiteprint for light mode (same tokens as gonzalomb.github.io).
export const themes = {
  dark: {
    paper: "#0b2748",
    gridMinor: "rgba(150,190,240,0.07)",
    gridMajor: "rgba(150,190,240,0.14)",
    line: "rgba(190,215,245,0.26)",
    strong: "rgba(214,230,250,0.62)",
    ink: "#e6effb",
    dim: "#9db4d3",
    faint: "#6d87aa",
    cyan: "#7cc4ff",
    warm: "#f2d28b",
  },
  light: {
    paper: "#f5f8fc",
    gridMinor: "rgba(11,39,72,0.05)",
    gridMajor: "rgba(11,39,72,0.1)",
    line: "rgba(11,39,72,0.2)",
    strong: "rgba(11,39,72,0.6)",
    ink: "#0b2748",
    dim: "#45607f",
    faint: "#7d93ad",
    cyan: "#1d6fc2",
    warm: "#9a6511",
  },
};

export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const caps = (s) => esc(s.toUpperCase());

const faces = {
  "sans-400": ["Sheet Sans", 400, "plex-sans-400.woff2"],
  "sans-500": ["Sheet Sans", 500, "plex-sans-500.woff2"],
  "mono-400": ["Sheet Mono", 400, "plex-mono-400.woff2"],
  "mono-500": ["Sheet Mono", 500, "plex-mono-500.woff2"],
};

export function style(t, keys, extra = "") {
  const fontFaces = keys.map((k) => {
    const [family, weight, file] = faces[k];
    const data = readFileSync(here(`fonts/${file}`)).toString("base64");
    return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
  });
  return `<style>
${fontFaces.join("\n")}
text{font-family:"Sheet Mono","IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${t.ink}}
.sans{font-family:"Sheet Sans","IBM Plex Sans",-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}
.label{font-size:14px;font-weight:500;letter-spacing:.12em}
.zone{font-size:11px;fill:${t.faint}}
${extra}
</style>`;
}

const sans500 = JSON.parse(readFileSync(here("fonts/plex-sans-500.json"), "utf8"));

/** Width of a string set in Plex Sans 500. */
export function measure(s, size, tracking = 0) {
  return [...s].reduce((sum, c) => sum + (sans500.widths[c] ?? 600) / sans500.upm + tracking, 0) * size;
}

/** Breaks text into at most `max` lines that fit `width`; the last one ends in an ellipsis if it had to be cut. */
export function wrap(text, size, width, max, tracking = 0) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next, size, tracking) <= width || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  if (lines.length <= max) return lines;
  let last = lines.slice(max - 1).join(" ");
  while (last && measure(`${last}…`, size, tracking) > width) last = last.slice(0, -1).trimEnd();
  return [...lines.slice(0, max - 1), `${last}…`];
}

/** Paper, drafting grid and double frame; `zones` adds the numbered marks along the band between the frames. */
export function sheet(t, { w, h, outer, inner, zones = false }) {
  const iw = w - inner * 2;
  const ih = h - inner * 2;
  const out = [
    `<defs>
<pattern id="minor" width="20" height="20" patternUnits="userSpaceOnUse" x="${inner}" y="${inner}"><path d="M20 .5H.5V20" fill="none" stroke="${t.gridMinor}"/></pattern>
<pattern id="major" width="100" height="100" patternUnits="userSpaceOnUse" x="${inner}" y="${inner}"><path d="M100 .5H.5V100" fill="none" stroke="${t.gridMajor}"/></pattern>
</defs>`,
    `<rect width="${w}" height="${h}" fill="${t.paper}"/>`,
    `<rect x="${inner}" y="${inner}" width="${iw}" height="${ih}" fill="url(#minor)"/>`,
    `<rect x="${inner}" y="${inner}" width="${iw}" height="${ih}" fill="url(#major)"/>`,
    `<rect x="${outer + 0.5}" y="${outer + 0.5}" width="${w - outer * 2 - 1}" height="${h - outer * 2 - 1}" fill="none" stroke="${t.line}"/>`,
    `<rect x="${inner}" y="${inner}" width="${iw}" height="${ih}" fill="none" stroke="${t.strong}" stroke-width="1.5"/>`,
  ];
  if (!zones) return out.join("\n");

  const cols = 6;
  const rows = Math.max(1, Math.round(ih / 140));
  const mid = (outer + inner) / 2;
  for (let i = 0; i < cols; i++) {
    const x = inner + (iw / cols) * (i + 0.5);
    if (i) {
      const tick = inner + (iw / cols) * i;
      out.push(`<path d="M${tick} ${outer}V${inner}M${tick} ${h - inner}V${h - outer}" stroke="${t.line}"/>`);
    }
    out.push(`<text class="zone" x="${x}" y="${mid + 4}" text-anchor="middle">${i + 1}</text>`);
    out.push(`<text class="zone" x="${x}" y="${h - mid + 4}" text-anchor="middle">${i + 1}</text>`);
  }
  for (let j = 0; j < rows; j++) {
    const y = inner + (ih / rows) * (j + 0.5) + 4;
    const letter = String.fromCharCode(65 + j);
    if (j) {
      const tick = inner + (ih / rows) * j;
      out.push(`<path d="M${outer} ${tick}H${inner}M${w - inner} ${tick}H${w - outer}" stroke="${t.line}"/>`);
    }
    out.push(`<text class="zone" x="${mid}" y="${y}" text-anchor="middle">${letter}</text>`);
    out.push(`<text class="zone" x="${w - mid}" y="${y}" text-anchor="middle">${letter}</text>`);
  }
  return out.join("\n");
}

export function svg(w, h, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
${body}
</svg>
`;
}

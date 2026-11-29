// Renders the profile sheet (assets/*.svg) in both GitHub themes.
// Edit the content below and run: node scripts/build.mjs
//
// Text is placed by hand on a 1200px-wide sheet, so keep new strings about
// as long as the ones they replace. Fonts: IBM Plex (SIL OFL, scripts/fonts/OFL.txt),
// subset to Latin and embedded so the sheet renders the same everywhere.

import { readFileSync, writeFileSync } from "node:fs";

const here = (p) => new URL(p, import.meta.url);

const content = {
  eyebrow: "Cloud Architect · Full-Stack Engineer",
  name: "Gonzalo Meana Balseiro",
  lede: [
    "I design cloud architectures and build them",
    "end to end: from the infrastructure to the",
    "last pixel, with the AI in between.",
  ],
  layers: [
    ["Interface", "React · TypeScript · Svelte"],
    ["Services", "FastAPI · Node · Go · gRPC"],
    ["Agents", "LLMs · RAG · multi-agent"],
    ["Cloud", "Azure · AKS · Docker · BTP"],
  ],
  // [label, value, cell width]; widths add up to the inner frame (1128)
  titleBlock: [
    ["Drawn by", "G. Meana Balseiro", 220],
    ["Location", "Seoul · 37.5665° N 126.9780° E", 340],
    ["Team", "Samil PwC · GenAI", 230],
    ["Languages", "es · en · ko", 170],
    ["Dwg no.", "GMB-000", 168],
  ],
  specs: [
    ["2019", "Shipping since", "KR · ES · UK · MX · US"],
    ["4", "GenAI products", "architected end to end"],
    ["400k+", "Expert documents", "behind Tax Agent (SaaS)"],
    ["#1", "WMT 2024 · patent task", "presented at EMNLP 2024"],
  ],
};

// Prussian-blue blueprint for dark mode, whiteprint for light mode (same tokens as gonzalomb.github.io).
const themes = {
  dark: {
    paper: "#0b2748",
    well: "#081f3b",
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
    well: "#ffffff",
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

const W = 1200;
const OUTER = 16; // outer frame inset
const INNER = 36; // inner frame inset; the band between holds the zone marks

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const caps = (s) => esc(s.toUpperCase());

const faces = {
  "sans-400": ["Sheet Sans", 400, "plex-sans-400.woff2"],
  "sans-500": ["Sheet Sans", 500, "plex-sans-500.woff2"],
  "mono-400": ["Sheet Mono", 400, "plex-mono-400.woff2"],
  "mono-500": ["Sheet Mono", 500, "plex-mono-500.woff2"],
};

function fontFaces(keys) {
  return keys
    .map((k) => {
      const [family, weight, file] = faces[k];
      const data = readFileSync(here(`fonts/${file}`)).toString("base64");
      return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
    })
    .join("\n");
}

function style(t, keys, extra = "") {
  return `<style>
${fontFaces(keys)}
text{font-family:"Sheet Mono","IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${t.ink}}
.sans{font-family:"Sheet Sans","IBM Plex Sans",-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}
.label{font-size:12px;font-weight:500;letter-spacing:.12em;fill:${t.dim}}
.zone{font-size:11px;fill:${t.faint}}
${extra}
</style>`;
}

/** Paper and double frame; the drawing sheet also gets the grid and zone marks along the band. */
function sheet(t, H, { drawing }) {
  const iw = W - INNER * 2;
  const ih = H - INNER * 2;
  const cols = 6;
  const rows = Math.max(1, Math.round(ih / 140));
  const out = [
    `<rect width="${W}" height="${H}" fill="${t.paper}"/>`,
    `<rect x="${OUTER + 0.5}" y="${OUTER + 0.5}" width="${W - OUTER * 2 - 1}" height="${H - OUTER * 2 - 1}" fill="none" stroke="${t.line}"/>`,
    `<rect x="${INNER}" y="${INNER}" width="${iw}" height="${ih}" fill="none" stroke="${t.strong}" stroke-width="1.5"/>`,
  ];
  if (!drawing) return out.join("\n");
  out.splice(
    1,
    0,
    `<rect x="${INNER}" y="${INNER}" width="${iw}" height="${ih}" fill="url(#minor)"/>`,
    `<rect x="${INNER}" y="${INNER}" width="${iw}" height="${ih}" fill="url(#major)"/>`,
  );
  for (let i = 1; i < cols; i++) {
    const x = INNER + (iw / cols) * i;
    out.push(`<path d="M${x} ${OUTER}V${INNER}M${x} ${H - INNER}V${H - OUTER}" stroke="${t.line}"/>`);
  }
  for (let j = 1; j < rows; j++) {
    const y = INNER + (ih / rows) * j;
    out.push(`<path d="M${OUTER} ${y}H${INNER}M${W - INNER} ${y}H${W - OUTER}" stroke="${t.line}"/>`);
  }
  const mid = (OUTER + INNER) / 2;
  for (let i = 0; i < cols; i++) {
    const x = INNER + (iw / cols) * (i + 0.5);
    out.push(`<text class="zone" x="${x}" y="${mid + 4}" text-anchor="middle">${i + 1}</text>`);
    out.push(`<text class="zone" x="${x}" y="${H - mid + 4}" text-anchor="middle">${i + 1}</text>`);
  }
  for (let j = 0; j < rows; j++) {
    const y = INNER + (ih / rows) * (j + 0.5) + 4;
    const letter = String.fromCharCode(65 + j);
    out.push(`<text class="zone" x="${mid}" y="${y}" text-anchor="middle">${letter}</text>`);
    out.push(`<text class="zone" x="${W - mid}" y="${y}" text-anchor="middle">${letter}</text>`);
  }
  return out.join("\n");
}

function grid(t) {
  return `<defs>
<pattern id="minor" width="20" height="20" patternUnits="userSpaceOnUse" x="${INNER}" y="${INNER}"><path d="M20 .5H.5V20" fill="none" stroke="${t.gridMinor}"/></pattern>
<pattern id="major" width="100" height="100" patternUnits="userSpaceOnUse" x="${INNER}" y="${INNER}"><path d="M100 .5H.5V100" fill="none" stroke="${t.gridMajor}"/></pattern>
</defs>`;
}

function svg(H, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
${body}
</svg>
`;
}

function header(t) {
  const H = 500;
  const tbTop = 384; // title block across the bottom of the sheet
  const left = 84;

  // section drawing: the stack, top (last pixel) to bottom (infrastructure)
  const sx = 770, sw = 300, sy = 112, lh = 50, gap = 12;
  const sBottom = sy + content.layers.length * lh + (content.layers.length - 1) * gap;
  const path = 1040; // request path through the layers
  const dimX = 1100;

  const layers = content.layers
    .map(([name, sub], i) => {
      const y = sy + i * (lh + gap);
      return `<rect x="${sx + 0.5}" y="${y + 0.5}" width="${sw - 1}" height="${lh - 1}" fill="${t.well}" fill-opacity=".72" stroke="${t.strong}"/>
<text x="${sx + 18}" y="${y + 21}" style="font-size:13px;font-weight:500;letter-spacing:.12em">${caps(name)}</text>
<text x="${sx + 18}" y="${y + 39}" style="font-size:14px;fill:${t.dim}">${esc(sub)}</text>`;
    })
    .join("\n");

  let x = INNER;
  const cells = content.titleBlock
    .map(([k, v, w], i) => {
      const last = i === content.titleBlock.length - 1;
      const cell = `${i ? `<path d="M${x} ${tbTop}V${H - INNER}" stroke="${t.strong}"/>` : ""}
<text class="label" x="${x + 20}" y="${tbTop + 30}">${caps(k)}</text>
<text x="${x + 20}" y="${tbTop + 58}" style="font-size:16px${last ? `;font-weight:500;fill:${t.warm}` : ""}">${esc(v)}</text>`;
      x += w;
      return cell;
    })
    .join("\n");

  const arrow = (y, dir) => `<path d="M${dimX} ${y}l-4 ${dir * 10}h8z" fill="${t.cyan}"/>`;

  const body = `${grid(t)}
${style(
    t,
    Object.keys(faces),
    `.packet{fill:${t.cyan};animation:travel 7s cubic-bezier(.65,0,.35,1) infinite}
@keyframes travel{0%{transform:translateY(0);opacity:0}6%{opacity:1}44%,56%{transform:translateY(${sBottom - sy}px);opacity:1}94%{opacity:1}100%{transform:translateY(0);opacity:0}}
@media (prefers-reduced-motion:reduce){.packet{animation:none;opacity:0}}`,
  )}
${sheet(t, H, { drawing: true })}

<text x="${left}" y="132" style="font-size:15px;font-weight:500;letter-spacing:.14em;fill:${t.cyan}">${caps(content.eyebrow)}</text>
<text class="sans" x="${left - 3}" y="204" style="font-size:60px;font-weight:500;letter-spacing:-.015em">${esc(content.name)}</text>
${content.lede.map((l, i) => `<text class="sans" x="${left}" y="${258 + i * 32}" style="font-size:24px;fill:${t.dim}">${esc(l)}</text>`).join("\n")}

<text class="label" x="${sx}" y="${sy - 16}">SECTION A–A</text>
<text class="label" x="${sx + sw}" y="${sy - 16}" text-anchor="end">SCALE 1 : 1</text>
<path d="M${path} ${sy}V${sBottom}" stroke="${t.cyan}" stroke-opacity=".55" stroke-dasharray="2 4"/>
${layers}
<circle class="packet" cx="${path}" cy="${sy}" r="4"/>
<path d="M${sx + sw + 8} ${sy}H${dimX + 8}M${sx + sw + 8} ${sBottom}H${dimX + 8}" stroke="${t.line}"/>
<path d="M${dimX} ${sy + 2}V${sBottom - 2}" stroke="${t.cyan}"/>
${arrow(sy, 1)}
${arrow(sBottom, -1)}
<text x="${dimX + 20}" y="${(sy + sBottom) / 2}" transform="rotate(-90 ${dimX + 20} ${(sy + sBottom) / 2})" text-anchor="middle" style="font-size:12px;font-weight:500;letter-spacing:.16em;fill:${t.cyan}">END TO END</text>

<rect x="${INNER}" y="${tbTop}" width="${W - INNER * 2}" height="${H - INNER - tbTop}" fill="${t.paper}"/>
<path d="M${INNER} ${tbTop}H${W - INNER}" stroke="${t.strong}" stroke-width="1.5"/>
<rect x="${INNER}" y="${INNER}" width="${W - INNER * 2}" height="${H - INNER * 2}" fill="none" stroke="${t.strong}" stroke-width="1.5"/>
${cells}`;

  return svg(
    H,
    `${content.name}: ${content.eyebrow}. ${content.lede.join(" ")}`,
    body,
  );
}

function specs(t) {
  const H = 220;
  const iw = W - INNER * 2;
  const cw = iw / content.specs.length;
  const cells = content.specs
    .map(([num, label, sub], i) => {
      const x = INNER + i * cw;
      return `${i ? `<path d="M${x} ${INNER}V${H - INNER}" stroke="${t.line}"/>` : ""}
<text class="label" x="${x + 28}" y="70" style="fill:${t.cyan}">${caps(label)}</text>
<text class="sans" x="${x + 26}" y="130" style="font-size:48px;font-weight:500;letter-spacing:-.01em">${esc(num)}</text>
<text x="${x + 28}" y="162" style="font-size:14px;fill:${t.dim}">${esc(sub)}</text>`;
    })
    .join("\n");

  return svg(
    H,
    content.specs.map(([n, l, s]) => `${n} ${l.toLowerCase()} (${s})`).join("; "),
    `${style(t, ["sans-500", "mono-400", "mono-500"])}
${sheet(t, H, { drawing: false })}
${cells}`,
  );
}

for (const [name, t] of Object.entries(themes)) {
  writeFileSync(here(`../assets/header-${name}.svg`), header(t));
  writeFileSync(here(`../assets/specs-${name}.svg`), specs(t));
}
console.log("assets/header-{dark,light}.svg, assets/specs-{dark,light}.svg");

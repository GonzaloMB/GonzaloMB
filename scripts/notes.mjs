// Draws the latest blog notes as cards (assets/notes/*.svg) and links them from README.md.
// Run: node scripts/notes.mjs (the notes workflow runs it daily)

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { caps, esc, sheet, style, svg, themes, wrap } from "./sheet.mjs";

const FEED = "https://gonzalomb.github.io/es/feed.xml";
const COUNT = 4;
const START = "<!-- notes:start -->";
const END = "<!-- notes:end -->";

const readmePath = new URL("../README.md", import.meta.url);
const dir = new URL("../assets/notes/", import.meta.url);

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

const field = (item, name) => decode(item.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? "");

const res = await fetch(FEED);
if (!res.ok) throw new Error(`${FEED} answered ${res.status}`);
const all = [...(await res.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => item);
if (!all.length) throw new Error(`no posts in ${FEED}`);

// The feed lists every post, newest first, so drawing numbers (GMB-001…) follow from the position.
const notes = all.slice(0, COUNT).map((item, i) => {
  const title = field(item, "title");
  const link = field(item, "link");
  const [topic, name] = title.includes(" | ") ? title.split(" | ", 2) : ["Nota", title];
  return {
    title,
    topic,
    name,
    link,
    slug: link.split("/").filter(Boolean).pop(),
    date: new Date(field(item, "pubDate")).toISOString().slice(0, 10),
    number: `GMB-${String(all.length - i).padStart(3, "0")}`,
  };
});

const W = 600;
const H = 300;
const INNER = 26;

function card(t, note) {
  const lines = wrap(note.name, 32, W - 100, 2, -0.01);
  return svg(
    W,
    H,
    `${note.number} · ${note.title} · ${note.date}`,
    `${style(t, ["sans-500", "mono-400", "mono-500"])}
${sheet(t, { w: W, h: H, outer: 12, inner: INNER })}
<rect x="${INNER + 0.75}" y="${INNER + 0.75}" width="${W - INNER * 2 - 1.5}" height="${84 - INNER - 0.75}" fill="${t.paper}"/>
<path d="M${INNER} 84H${W - INNER}" stroke="${t.strong}"/>
<text class="label" x="50" y="62" style="fill:${t.warm}">${caps(note.number)}</text>
<text x="${W - 50}" y="62" text-anchor="end" style="font-size:14px;fill:${t.dim}">${note.date}</text>
<text x="50" y="126" style="font-size:15px;font-weight:500;letter-spacing:.14em;fill:${t.cyan}">${caps(note.topic)}</text>
${lines.map((l, i) => `<text class="sans" x="48" y="${168 + i * 40}" style="font-size:32px;font-weight:500;letter-spacing:-.01em">${esc(l)}</text>`).join("\n")}
<text class="label" x="50" y="250" style="fill:${t.cyan}">LEER</text>
<path d="M100 245h26m-6-5 6 5-6 5" fill="none" stroke="${t.cyan}" stroke-width="1.5"/>`,
  );
}

mkdirSync(dir, { recursive: true });
const keep = new Set();
for (const note of notes) {
  for (const [name, t] of Object.entries(themes)) {
    const file = `${note.slug}-${name}.svg`;
    writeFileSync(new URL(file, dir), card(t, note));
    keep.add(file);
  }
}
for (const file of readdirSync(dir)) if (!keep.has(file)) rmSync(new URL(file, dir));

const cards = notes
  .map(
    (n) =>
      `<a href="${n.link}"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/notes/${n.slug}-dark.svg"><img src="assets/notes/${n.slug}-light.svg" width="49%" alt="${esc(`${n.title} (${n.date})`)}"></picture></a>`,
  )
  .join("\n");

const readme = readFileSync(readmePath, "utf8");
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from < 0 || to < from) throw new Error(`README.md needs ${START} and ${END}`);

writeFileSync(readmePath, `${readme.slice(0, from + START.length)}\n<p align="center">\n${cards}\n</p>\n${readme.slice(to)}`);
console.log(notes.map((n) => `${n.number}  ${n.date}  ${n.title}`).join("\n"));

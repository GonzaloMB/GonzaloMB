// Refreshes the "Latest notes" list in README.md from the blog's RSS feed.
// Run: node scripts/notes.mjs (the notes workflow runs it daily)

import { readFileSync, writeFileSync } from "node:fs";

const FEED = "https://gonzalomb.github.io/en/feed.xml";
const COUNT = 3;
const START = "<!-- notes:start -->";
const END = "<!-- notes:end -->";

const readmePath = new URL("../README.md", import.meta.url);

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
const xml = await res.text();

const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, COUNT).map(([, item]) => ({
  title: field(item, "title"),
  link: field(item, "link"),
  date: new Date(field(item, "pubDate")).toISOString().slice(0, 10),
}));
if (!items.length) throw new Error(`no posts in ${FEED}`);

const list = items.map(({ title, link, date }) => `- \`${date}\` [${title.replace(/[[\]]/g, "\\$&")}](${link})`).join("\n");

const readme = readFileSync(readmePath, "utf8");
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from < 0 || to < from) throw new Error(`README.md needs ${START} and ${END}`);

writeFileSync(readmePath, `${readme.slice(0, from + START.length)}\n${list}\n${readme.slice(to)}`);
console.log(list);

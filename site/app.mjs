// Builds the page from data/topics.json and data/studies/: the map, the table and the papers.

import { SCENES } from "./art.mjs";
import { drawLines } from "./map.mjs";

const app = document.getElementById("app");

const LABELS = {
  meaning: ["Meaning", "The studies mean something different by the hypothesis."],
  measurement: ["Measurement", "They mean the same, but tested it differently."],
  neither: ["Context and evidence", 'Where each study was done and what it found. The verdicts are mine, the <a href="https://v2020.hi-knowledge.org/invasion-biology/">Hi-Knowledge</a> labels are theirs.'],
};
// The part of each drawing that stands for its study
const CROPS = {
  "beisner-2006": "690 215 660 660",
  "capers-2007": "800 235 590 590",
  "yamanishi-2012": "1036 410 400 400",
};

let topics = [];
let ids = []; // the studies, in the order of their lines
let sources = {}; // where to look up each statement and test
let results = {}; // the same, but for a test it's the verdict, what it tested, what it found and where

// Text

const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rich = (text) => escape(text).replace(/\*([^*]+)\*/g, "<em>$1</em>");
const unbroken = (text) => escape(text).replace(/\S+-\S+/g, '<span class="nowrap">$&</span>');
const nameOf = (id) => id[0].toUpperCase() + id.slice(1).replace(/-(?=\d{4}$)/, " ");
const slug = (topic) => topic.name.toLowerCase().replaceAll(" ", "-");
const short = (topic) => topic.name.replace(/^Measure of (.)/, (_, c) => c.toUpperCase());

// Building blocks

const labelled = (label) => topics.filter((t) => t.label === label);

const heads = () => `<div class="heads cols"><span></span>${ids
  .map((id) => `<div><svg class="pic" data-study="${id}" viewBox="${CROPS[id]}" aria-hidden="true">${SCENES[id]()}</svg><b>${nameOf(id)}</b></div>`)
  .join("")}</div>`;

const labelTitle = (label) => `<div class="group-title"><h2>${LABELS[label][0]}</h2><p>${LABELS[label][1]}</p></div>`;

// The map

/** The middle of the lines of some studies, counted from the left. */
const lane = (at) => at.reduce((sum, id) => sum + ids.indexOf(id), 0) / at.length;

const first = (id) => nameOf(id).split(" ")[0];
const dot = (id) => `<span class="dot" style="background: var(--${id})"></span>`;

const who = (at) => (at.length === ids.length ? "all three" : at.map(first).join(" and "));

/** The same for phones, with a dot in the color of each line. */
const dotted = (at) =>
  at.length === ids.length
    ? `${at.map(dot).join("")}all three`
    : at.map((id) => `<span class="name">${dot(id)}${first(id)}</span>`).join("");

/** One row of points. Studies with the same words share a point. On phones, a point is a box in the colors of its lines. */
const split = (topic, row) => {
  const words = (id) => topic.studies[id].map[row];
  const points = [...Map.groupBy(ids.filter(words), words)];
  if (!points.length) return "";
  return `<ul class="split${row ? " extra" : ""}">${points
    .map(([text, at], i) => {
      const end = points[i + 1] ? 2 * lane(points[i + 1][1]) + 1 : 2 * ids.length + 1;
      // shortcut: on phones, a box only covers studies next to each other, change this once only the outer two agree
      const colors = at.map((id, n) => `var(--${id}) 0 ${(100 * (n + 1)) / at.length}%`);
      return `<li class="answer" style="--from: ${2 * lane(at) + 1}; --to: ${end}; --first: ${ids.indexOf(at[0]) + 1}; --count: ${at.length}; --outline: linear-gradient(90deg, ${colors})">
        <span class="marks"><span class="station">${at.map((id) => `<i data-study="${id}"></i>`).join("")}</span></span>
        <span class="text"><b>${unbroken(text)}</b> <small>${who(at)}</small><span class="dotted" aria-hidden="true">${dotted(at)}</span></span></li>`;
    })
    .join("")}</ul>`;
};

const stop = (topic, level = "h3") => `<div class="stop">
    <${level}><a href="#${slug(topic)}">${short(topic)}</a></${level}>${split(topic, 0)}${split(topic, 1)}
  </div>`;

const zone = (label) => `<section class="group zone ${label}">
    ${labelTitle(label)}
    ${labelled(label).map((t) => stop(t)).join("")}
  </section>`;

const mapPart = () => `<div class="map">
    <svg class="lines" aria-hidden="true">${ids.map((id) => `<path data-study="${id}" style="stroke: var(--${id})"/>`).join("")}</svg>
    ${heads()}
    ${labelled("same").map((t) => stop(t, "h2")).join("")}
    ${zone("meaning")}${zone("measurement")}
    <div class="stop last"><div><h2 id="table">In detail</h2><p>Open a row for my reason and the pages in the papers.</p></div></div>
  </div>`;

// The table

/** The pages and search phrases behind a cell, with each page named once. */
const places = (list, lookup) => `<ul class="places">${[...Map.groupBy(list.map((id) => lookup[id]), (s) => s.where)]
  .map(([where, found]) => {
    const phrases = new Set(found.map((s) => `<q>${escape(s.phrase)}</q>`));
    return `<li>${rich(where)}. Search for ${[...phrases].join(" or ")}</li>`;
  })
  .join("")}</ul>`;

const cells = (topic, render) =>
  ids.map((id) => `<div class="cell"><b>${nameOf(id)}</b>${render(topic.studies[id])}</div>`).join("");

const row = (topic) => `<div class="row" id="${slug(topic)}">
    <div class="line cols">
      <h3><button aria-expanded="false"><span>${short(topic)}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12"/><path class="up" d="M8 2v12"/></svg></button></h3>
      ${cells(topic, (cell) => `<p>${rich(cell.summary)}</p>`)}
    </div>
    <div class="more" inert><div><div class="cols">
      <p class="reason">${rich(topic.explanation)}</p>
      ${cells(topic, (cell) => places(cell.ids, topic.label === "neither" ? results : sources))}
    </div></div></div>
  </div>`;

const group = (label) => `<section class="group ${label}">
    ${labelTitle(label)}
    ${labelled(label).map(row).join("")}
  </section>`;

const tablePart = () => `<div class="table">
    ${heads()}
    <section class="group same">${labelled("same").map(row).join("")}</section>
    ${group("meaning")}${group("measurement")}${group("neither")}
  </div>`;

// The papers

const papersPart = (papers) => `<footer><h2>The papers</h2><ul>${papers
  .map(({ citation: c }) => {
    const volume = c.volume + (c.issue ? `(${c.issue})` : "");
    return `<li>${escape(c.authors.join(", "))} (${c.year}). ${rich(c.title)}. <em>${escape(c.journal)}</em> ${volume}, ${c.first_page}–${c.last_page}. <a href="https://doi.org/${c.doi}">doi.org/${escape(c.doi)}</a></li>`;
  })
  .join("")}</ul></footer>`;

// Opening rows

const open = (row, on) => {
  row.classList.toggle("open", on);
  row.querySelector("button").setAttribute("aria-expanded", on);
  row.querySelector(".more").inert = !on;
};

/** Opens the row that the page's address ends in, such as #who-invades. */
const openLinked = () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches(".row")) open(target, true);
  return target;
};
addEventListener("hashchange", openLinked);
// The second click on the link in the intro doesn't change the address, so it has to open the row itself.
document.querySelector(".claim a").addEventListener("click", () => setTimeout(openLinked));

app.addEventListener("click", (e) => {
  const link = e.target.closest(".stop a");
  if (link) {
    const row = document.getElementById(link.hash.slice(1));
    open(row, true);
    // After the browser has jumped to the row
    setTimeout(() => row.querySelector("button").focus({ preventScroll: true }));
    return;
  }
  const line = e.target.closest(".line");
  if (!line || getSelection().toString()) return; // the visitor is copying text
  const row = line.closest(".row");
  open(row, !row.classList.contains("open"));
});

// Start

const read = async (path) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};

try {
  topics = await read("data/topics.json");
  ids = Object.keys(topics[0].studies);
  const papers = await Promise.all(ids.map((id) => read(`data/studies/${id}.json`)));
  sources = Object.fromEntries(
    papers.flatMap((p) => [
      ...[...p.hypothesis, ...p.operationalization, ...p.context, ...p.evidence].map((s) => [s.id, s.source]),
      ...p.tests.map((t) => [t.id, t.operationalization.source]),
    ]),
  );
  results = { ...sources };
  for (const { id, hypothesis, evidence } of papers.flatMap((p) => p.tests)) {
    const verdict = evidence.verdict === "neutral" ? "" : `${evidence.verdict[0].toUpperCase()}${evidence.verdict.slice(1)}: `;
    results[id] = { ...evidence.source, where: `${verdict}${hypothesis.version} Result: ${evidence.result} See ${evidence.source.where}` };
  }

  app.innerHTML = mapPart() + tablePart() + papersPart(papers);
  drawLines(app.querySelector(".map"), app.querySelector(".table"), ids);

  // The browser looked for the row before it was there. After a reload, it goes back to where the visitor was instead.
  const target = openLinked();
  const [{ type }] = performance.getEntriesByType("navigation");
  if (type === "navigate") target?.scrollIntoView({ behavior: "instant" });
} catch (error) {
  console.error(error);
  app.innerHTML = `<p class="loading">The study files didn’t load. Check your connection, then <a href="">reload the page</a>.</p>`;
}
app.removeAttribute("aria-busy");

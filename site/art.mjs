// The drawings of the studies. They are my own and aren't to scale.

const INK = "#17303f";
const PINK = "#ff6fa5"; // always the invader

const ostracod = (a, b) => `<g stroke="${b}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M-22 26l-8 16M-4 30l-4 17M14 28l6 16M-42-6q-16-12-26-4M-42 2q-16 0-22 10"/></g><path d="M-46 4C-46-28-14-40 16-32C46-24 52 6 36 22C16 40-44 38-46 4Z" fill="${a}"/><path d="M-30 14C-10 26 14 24 30 8" stroke="${b}" stroke-width="3" fill="none" opacity=".55"/><circle cx="-26" cy="-9" r="5.5" fill="${b}"/>`;

const daphnia = (a, b) => `<g stroke="${b}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M-16-30Q-34-54-56-50M-34-48Q-42-64-54-66M-16-30Q-6-58-22-74M34 32L56 58"/></g><path d="M-30-30C-20-54 14-46 30-18C46 12 40 38 14 42C-14 46-34 20-32-6C-46-8-42-22-30-30Z" fill="${a}"/><circle cx="-20" cy="-27" r="7" fill="${b}"/><path d="M2-14C16 0 18 18 8 32" stroke="${b}" stroke-width="3" fill="none" opacity=".55"/><circle cx="16" cy="10" r="5" fill="${b}" opacity=".5"/><circle cx="20" cy="-4" r="4" fill="${b}" opacity=".5"/>`;

const copepod = (a, b) => `<g stroke="${b}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M-4-34Q-40-46-64-14M4-34Q40-46 64-14M-5 36L-14 66M5 36L14 66M-18 0l-14 12M18 0l14 12"/></g><path d="M0-46C26-40 26 6 8 24L6 42H-6L-8 24C-26 6-26-40 0-46Z" fill="${a}"/><path d="M-17-10H17M-14 6H14" stroke="${b}" stroke-width="3" opacity=".5"/><circle cy="-32" r="5" fill="${b}"/>`;

const snail = (a, b) => `<path d="M-50 34C-56 20-40 18-26 20L34 18C52 18 56 34 44 36Z" fill="${b}"/><path d="M-42 22l-12-20M-34 20l-4-20" stroke="${b}" stroke-width="4" stroke-linecap="round"/><circle cx="8" cy="-6" r="33" fill="${a}"/><path d="M8-6c4-6 12 0 8 7c-6 9-22 4-21-9c1-17 24-22 33-7" stroke="${b}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;

const crayfish = (a, b) => `<g stroke="${a}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-10 14l-10 24M4 15l-4 25M18 14l4 24M-10-14l-10-24M4-15l-4-25M18-14l4-24M-34-9Q-60-30-74-22M-34 9Q-60 30-74 22"/><path d="M-40-4Q-84-14-110-6M-40 4Q-84 14-110 6" stroke-width="2.5"/></g><path d="M-74-22c-8-16-32-18-40-4c10-2 14 2 16 6c-8 2-12 6-12 12c18 6 34-2 36-14ZM-74 22c-8 16-32 18-40 4c10 2 14-2 16-6c-8-2-12-6-12-12c18-6 34 2 36 14Z" fill="${a}"/><path d="M-44 0C-34-20 12-20 26-14L62-10L78-24L74 0L78 24L62 10L26 14C12 20-34 20-44 0Z" fill="${a}"/><path d="M26-13V13M38-12V12M50-11V11M6-16Q12 0 6 16" stroke="${b}" stroke-width="3" fill="none"/><circle cx="-34" cy="-7" r="3.5" fill="${b}"/><circle cx="-34" cy="7" r="3.5" fill="${b}"/>`;

// Plants grow up from 0,0.
const milfoil = (color, height) => {
  let s = `<path d="M0 0Q14 ${-height / 2} 0 ${-height}" stroke="${color}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  for (let y = 24; y < height; y += 22) {
    const x = 28 * (y / height) * (1 - y / height);
    const w = 34 * (1 - (y / height) * 0.55);
    s += `<path d="M${x} ${-y}q${-w * 0.6}-4 ${-w} ${-w * 0.55}M${x} ${-y}q${w * 0.6}-4 ${w} ${-w * 0.55}M${x} ${-y}q${-w * 0.3}-10 ${-w * 0.5} ${-w * 0.8}M${x} ${-y}q${w * 0.3}-10 ${w * 0.5} ${-w * 0.8}" stroke="${color}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
  return s;
};

const weed = (color, height) => {
  let s = `<path d="M0 0Q-18 ${-height / 2} 4 ${-height}" stroke="${color}" stroke-width="6" fill="none"/>`;
  for (let y = 30, right = false; y <= height; y += 30, right = !right) {
    const x = right ? 16 : -34;
    s += `<ellipse cx="${x}" cy="${-y}" rx="28" ry="10" transform="rotate(${right ? -28 : 28} ${x} ${-y})" fill="${color}"/>`;
  }
  return s;
};

const grass = (color, height) =>
  [-30, -14, 0, 15, 32]
    .map((x, i) => `<path d="M${x * 0.4 - 5} 0Q${x * 0.6} ${-height * 0.6} ${x * 1.7} ${-height * (1 - (i % 2) * 0.2)}Q${x * 0.9 + 10} ${-height * 0.5} ${x * 0.4 + 6} 0Z" fill="${color}"/>`)
    .join("");

const lily = (color, height) =>
  `<path d="M0 0Q30 ${-height / 2} 0 ${-height}" stroke="${color}" stroke-width="5" fill="none"/><path d="M-70 ${-height}Q0 ${-height - 20} 70 ${-height}Q0 ${-height + 22}-70 ${-height}Z" fill="${color}"/>`;

// The inner group is free for the animation, so it never overwrites the position.
const at = (x, y, scale, drawing, name = "", turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})"><g class="${name}">${drawing}</g></g>`;

const CUP = "M740 250H1300L1236 812Q1232 838 1204 838H836Q808 838 804 812Z";

// Seven residents: 3 Cladocera, 2 Ostracoda and 2 Copepoda (Beisner-X3), and 3 invaders (Beisner-M4).
const pool = () =>
  `<circle cx="1290" cy="120" r="70" fill="#fff3c4"/><rect y="800" width="1440" height="100" fill="#e79a3c"/>
  <path d="${CUP}" fill="#fff" opacity=".45"/><path d="M757 400H1283L1236 812Q1232 838 1204 838H836Q808 838 804 812Z" fill="#4dbfd0"/>
  <path d="${CUP}" fill="none" stroke="${INK}" stroke-width="8"/>` +
  [
    [860, 500, 0.95, daphnia],
    [1010, 470, 0.8, copepod],
    [1150, 540, 1, daphnia],
    [900, 650, 0.85, ostracod],
    [1050, 610, 0.8, copepod],
    [1170, 700, 0.95, daphnia],
    [960, 760, 0.8, ostracod],
  ]
    .map(([x, y, s, animal], i) => at(x, y, s, animal("#0b5566", "#eafcff"), "resident", ((i * 23) % 40) - 20))
    .join("") +
  [[930, 560], [1080, 745], [1215, 610]]
    .map(([x, y], i) => at(x, y, 1.05, ostracod(PINK, "#5c0f2e"), "newcomer", i * 30 - 20))
    .join("");

const lake = () =>
  `<rect y="400" width="1440" height="500" fill="#0f6a70"/><path d="M0 820Q360 770 760 820T1440 800V900H0Z" fill="#0a4a50"/>` +
  [
    [120, 845, grass, 180], [260, 840, milfoil, 230], [400, 845, weed, 210], [520, 845, grass, 160],
    [620, 830, lily, 415], [660, 842, milfoil, 240, PINK], [700, 840, milfoil, 330], [790, 835, grass, 210],
    [835, 838, milfoil, 320, PINK], [880, 830, weed, 300], [985, 835, lily, 420], [1060, 840, milfoil, 280],
    [1105, 838, milfoil, 390, PINK], [1150, 835, weed, 340], [1240, 830, grass, 230],
    [1290, 835, milfoil, 250, PINK], [1330, 830, milfoil, 360],
  ]
    .map(([x, y, plant, height, color = "#a8dc6d"]) => at(x, y, 1, plant(color, height), "plant"))
    .join("") +
  `<g transform="translate(0 70)"><g class="boat"><path d="M930 285H1250Q1230 350 1190 352H985Q945 350 930 285Z" fill="#c3472e"/><path d="M930 285H1250" stroke="${INK}" stroke-width="8"/><circle cx="1060" cy="190" r="26" fill="${INK}"/><path d="M1028 285Q1030 222 1060 220Q1092 222 1094 285Z" fill="#f6b93b"/><g class="rake"><path d="M1086 236L1190 640" stroke="${INK}" stroke-width="7"/><path d="M1160 650l60-16M1166 648l5 26M1181 644l5 26M1197 640l5 26M1213 636l5 26" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g></g></g>`;

// Two sheets with 13 snails each (Yamanishi-M4). The crayfish is the only predator the data names.
const canal = () => {
  let s = `<path d="M0 200Q360 176 720 200T1440 190V900H0Z" fill="#3b3576"/><path d="M0 700Q500 660 900 690T1440 670V900H0Z" fill="#1c183a"/>`;
  for (const [x, y, h] of [[80, 740, 190], [330, 720, 150], [1390, 700, 240], [600, 712, 130]])
    s += at(x, y, 1, grass("#5a53a3", h));
  for (const [x, y, size] of [[760, 655, 0.5], [1010, 650, 0.45], [1230, 648, 0.55]])
    s += at(x, y, size, snail(PINK, "#ffd9e6"));
  for (const X of [660, 1020]) {
    s += `<path d="M${X} 700h330l26 128h-382Z" fill="#5a53a3"/>`;
    for (let i = 0; i < 13; i++) {
      const back = i < 6;
      const n = back ? i : i - 6;
      s += at(X + (back ? 38 : 22) + n * (back ? 51 : 48), back ? 736 : 792, 0.42, snail(PINK, "#ffd9e6"), "glued");
    }
  }
  return s + at(1250, 480, 1.35, crayfish("#ffc45c", "#4d2a0a"), "predator") + at(930, 400, 0.8, crayfish("#ffc45c", "#4d2a0a"), "predator");
};

export const SCENES = { "beisner-2006": pool, "capers-2007": lake, "yamanishi-2012": canal };

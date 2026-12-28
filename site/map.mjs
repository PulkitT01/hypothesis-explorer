// Draws the lines of the map. CSS places the points, and the lines run through them.

/** Which lines turn between two rows. Of those that turn together, the outer one goes first, so they stay side by side. */
const turns = (from, to, ids, gap) => {
  const found = {};
  for (const way of [1, -1]) {
    const movers = ids.filter((id) => Math.sign(Math.round(to.x[id] - from.x[id])) === way);
    if (way > 0) movers.reverse();
    let together = [];
    for (const id of [...movers, null]) {
      const last = together.at(-1);
      if (last && (!id || (to.x[id] - from.x[last]) * way < -gap)) {
        together.forEach((x, i) => (found[x] = { before: i, after: together.length - 1 - i }));
        together = [];
      }
      together.push(id);
    }
  }
  return found;
};

/** `ids` are the studies in the order of their lines. The lines end at the pictures above the table. */
export const drawLines = (map, table, ids) => {
  const paths = [...map.querySelectorAll(".lines path")];
  const answers = [...map.querySelectorAll(".answer")];
  let height, routes, arrivals;

  const measure = () => {
    const origin = map.getBoundingClientRect();
    const place = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top };
    };
    const byStudy = (list) => Object.fromEntries([...list].map((el) => [el.dataset.study, place(el).x]));

    // The lines start below the pictures, or below the names if these stand under the pictures.
    const heads = map.querySelector(".heads"), last = map.querySelector(".last > div");
    const beside = getComputedStyle(heads.lastElementChild).display === "flex";
    const start = Math.max(...[...heads.querySelectorAll(beside ? ".pic" : "b")].map((el) => place(el).bottom));
    height = place(table).top + parseFloat(getComputedStyle(table.querySelector(".heads")).paddingTop);

    const rows = [
      { top: start, bottom: start, x: byStudy(heads.querySelectorAll(".pic")) },
      // On phones, the lines pass the titles of the two parts as well.
      ...[...map.querySelectorAll(beside ? ".split" : ".split, .group-title")].map((el) => ({
        title: el.matches(".extra") ? null : el.previousElementSibling,
        top: place(el.matches(".extra, .group-title") ? el : el.parentElement).top, // on phones, the stop's name comes first
        bottom: place(el).bottom,
        x: byStudy(el.querySelectorAll("i")),
      })),
      { ...place(last), title: last, x: {} },
      { top: height, bottom: height, x: beside ? byStudy(table.querySelectorAll(".heads .pic")) : {} },
    ];
    // Straight past a title without points, and on phones straight down to the pictures
    rows.forEach((row, i) => { if (!Object.keys(row.x).length) row.x = rows[i - 1].x; });
    // A line without a point in a row is already on its way to the next one.
    for (let i = rows.length - 2; i >= 0; i--) rows[i].x = { ...rows[i + 1].x, ...rows[i].x };

    const gap = rows[1].x[ids[1]] - rows[1].x[ids[0]]; // all lines run side by side there
    // On phones, a title hides the lines behind it. If it would hide only a part of a line, it gets wider and hides all of it.
    for (const { title, x } of rows) {
      if (!title) continue;
      title.style.minWidth = "";
      const { left, right } = title.getBoundingClientRect();
      const cut = Object.values(x).filter((at) => Math.abs(origin.left + at - right) < gap / 2);
      if (cut.length) title.style.minWidth = `${origin.left + Math.max(...cut) + gap / 2 - left}px`;
    }
    const steps = rows.slice(1).map((to, i) => turns(rows[i], to, ids, gap));
    routes = paths.map((path) => {
      const id = path.dataset.study;
      let d = `M${rows[0].x[id]} ${rows[0].top}`;
      const marks = [[rows[0].top, 0]]; // how long the line is at which height
      const mark = (y) => (path.setAttribute("d", d), marks.push([y, path.getTotalLength()]));
      rows.slice(1).forEach((to, i) => {
        const from = rows[i], x = from.x[id], end = to.x[id], turn = steps[i][id];
        if (turn) {
          const way = Math.sign(end - x), room = Math.abs(end - x) / 2;
          const y = (from.bottom + to.top) / 2 + ((turn.before - turn.after) / 2) * gap;
          const r = Math.min(room, y - from.bottom, gap * (1 + turn.before));
          const s = Math.min(room, to.top - y, gap * (1 + turn.after));
          d += `V${y - r}A${r} ${r} 0 0 ${way > 0 ? 0 : 1} ${x + way * r} ${y}H${end - way * s}A${s} ${s} 0 0 ${way > 0 ? 1 : 0} ${end} ${y + s}`;
        }
        d += `V${to.top}`;
        mark(to.top);
        if (to.bottom > to.top) (d += `V${to.bottom}`), mark(to.bottom);
      });
      return { path, marks };
    });
    arrivals = answers.map((el) => place(el.querySelector(".station")).top);
  };

  /** Draws all lines down to the same height, from 0 (the pictures on top) to 1 (the table). */
  const draw = (progress) => {
    const y = routes[0].marks[0][0] + progress * (height - routes[0].marks[0][0]);
    for (const { path, marks } of routes) {
      const i = Math.max(1, marks.findIndex(([at]) => at >= y));
      const [[y0, l0], [y1, l1]] = [marks[i - 1], marks[i]];
      const total = marks.at(-1)[1];
      path.style.strokeDasharray = total;
      path.style.strokeDashoffset = progress >= 1 ? 0 : total - (l0 + ((l1 - l0) * (y - y0)) / (y1 - y0 || 1));
    }
    answers.forEach((el, i) => el.classList.toggle("on", y >= arrivals[i] - 4));
  };

  // While the visitor scrolls, the lines run down to 78% of the window's height and glide the last bit.
  // With reduced motion, the whole map is there from the start.
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let progress = 0, frame = 0, last = 0;

  const goal = () => {
    if (calm.matches) return 1;
    const start = routes[0].marks[0][0];
    return Math.min(1, Math.max(0, (innerHeight * 0.78 - map.getBoundingClientRect().top - start) / (height - start)));
  };
  const glide = (now) => {
    const to = goal();
    progress += (to - progress) * (1 - Math.exp((last - now) / 130));
    last = now;
    if (calm.matches || Math.abs(to - progress) < 0.0004) progress = to;
    draw(progress);
    frame = progress === to ? 0 : requestAnimationFrame(glide);
  };
  const follow = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(glide);
  };

  const refresh = () => (measure(), draw(calm.matches ? 1 : progress), follow());
  const setMotion = () => (map.classList.toggle("live", !calm.matches), refresh());
  setMotion();
  calm.addEventListener("change", setMotion);
  new ResizeObserver(refresh).observe(map);
  document.fonts.ready.then(refresh);
  for (const event of ["scroll", "resize"]) addEventListener(event, follow, { passive: true });
};

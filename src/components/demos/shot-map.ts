type Shots = Record<string, number[][]>;
type Cell = { x: number; y: number; shots: number; goals: number; xg: number };
const data: { centers: number[][]; league: Shots } = JSON.parse(document.querySelector('#league-data')!.textContent!);
const cache = new Map<string, Shots>([['', data.league]]);
const root = document.querySelector<HTMLElement>('.demo.rink')!;
const team = root.querySelector<HTMLSelectElement>('#team')!;
const kind = root.querySelector<HTMLSelectElement>('#kind')!;
const rink = root.querySelector('svg')!;
const dots = rink.querySelector('#shot-dots')!;
const ring = rink.querySelector('#location')!;
const readout = root.querySelector('output')!;
const integer = new Intl.NumberFormat('en-US');
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

let cells: Cell[] = [];
let active: Cell | undefined;

function inspect(cell: Cell) {
  if (active === cell) return;
  active = cell;
  ring.setAttribute('cx', String(cell.x));
  ring.setAttribute('cy', String(cell.y));
  ring.setAttribute('visibility', 'visible');
  const count = integer.format(cell.shots);
  const chance = decimal.format(100 * cell.xg / cell.shots);
  readout.textContent = `${count} ${cell.shots === 1 ? 'shot' : 'shots'} · ${cell.goals} ${cell.goals === 1 ? 'goal' : 'goals'} · ${chance}% average chance`;
}

function draw(kinds: Shots) {
  const grid = new Map<number, Cell>();
  let shots = 0, goals = 0, expected = 0;
  for (const [code, rows] of Object.entries(kinds)) {
    if (kind.value && kind.value !== code) continue;
    for (const [index, n, g, xg] of rows) {
      const [x, y] = data.centers[index];
      const cell = grid.get(index) ?? { x, y: -y, shots: 0, goals: 0, xg: 0 };
      cell.shots += n;
      cell.goals += g;
      cell.xg += xg;
      grid.set(index, cell);
      shots += n;
      goals += g;
      expected += xg;
    }
  }

  root.querySelector('#shots')!.textContent = integer.format(shots);
  root.querySelector('#goals')!.textContent = integer.format(goals);
  root.querySelector('#xg')!.textContent = decimal.format(expected);
  cells = Array.from(grid.values()).sort((a, b) => b.shots - a.shots);
  const max = Math.log1p(cells[0]?.shots ?? 1);
  const marks = document.createDocumentFragment();
  for (const cell of cells) {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const chance = cell.xg / cell.shots;
    dot.setAttribute('cx', String(cell.x));
    dot.setAttribute('cy', String(cell.y));
    // A log scale keeps sparse locations legible beside the crowded crease.
    dot.setAttribute('r', (0.31 + 1.48 * (Math.log1p(cell.shots) / max) ** 1.55).toFixed(2));
    dot.setAttribute('class', 'level-' + (chance < .04 ? 0 : chance < .08 ? 1 : chance < .15 ? 2 : 3));
    marks.append(dot);
  }
  dots.replaceChildren(marks);
  active = undefined;
  ring.setAttribute('visibility', 'hidden');
  readout.textContent = cells.length ? 'Select a dot to inspect that area.' : 'No shots in this selection.';
}

function nearest(x: number, y: number, dx = 0, dy = 0) {
  let best: Cell | undefined;
  let distance = Infinity;
  for (const cell of cells) {
    const a = cell.x - x, b = cell.y - y;
    if ((dx || dy) && dx * a + dy * b <= 0) continue;
    const d = a * a + b * b;
    if (d < distance) {
      best = cell;
      distance = d;
    }
  }
  if (best) inspect(best);
}

function point(event: MouseEvent) {
  const matrix = rink.getScreenCTM();
  if (!matrix) return;
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  nearest(p.x, p.y);
}
rink.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') point(event);
});
rink.addEventListener('click', point);
rink.addEventListener('focus', () => { if (!active && cells.length) inspect(cells[0]); });
const directions: Record<string, number[]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
rink.addEventListener('keydown', event => {
  const direction = directions[event.key];
  if (!direction || !active) return;
  event.preventDefault();
  nearest(active.x, active.y, direction[0], direction[1]);
});
let loading: AbortController | undefined;
async function select() {
  loading?.abort();
  const club = team.value;
  const saved = cache.get(club);
  root.removeAttribute('aria-busy');
  if (saved) {
    draw(saved);
    return;
  }
  // If a second filter changes during the request, only its result may render.
  const controller = new AbortController();
  loading = controller;
  root.setAttribute('aria-busy', 'true');
  draw({});
  readout.textContent = 'Loading shots…';
  try {
    const response = await fetch(`/data/rink/${club}.json`, { signal: controller.signal });
    if (!response.ok) throw new Error('Team data unavailable');
    const shots: Shots = await response.json();
    if (controller.signal.aborted) return;
    cache.set(club, shots);
    draw(shots);
  } catch {
    if (controller.signal.aborted) return;
    team.value = '';
    draw(data.league);
    readout.textContent = 'Couldn’t load that team. Showing all teams.';
  } finally {
    if (!controller.signal.aborted) root.removeAttribute('aria-busy');
  }
}

team.addEventListener('change', select);
kind.addEventListener('change', select);
root.querySelector('#reset-rink')!.addEventListener('click', () => {
  team.value = kind.value = '';
  select();
});
select();

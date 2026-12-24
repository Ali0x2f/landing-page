'use strict';
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- The three suspects ---------- */
const SPECIES = {
  butterfly: {
    theme: '#063b45',
    caption: 'Fig. 1: me, flapping. Poke to molt.',
    bio: [
      ['I hatched from a terminal window somebody left open overnight. Lab results say ', 'butterfly', '. I have the wings, the drama, and a four-stage life cycle: egg, caterpillar, soup, deploy.'],
      ["I am currently between stages. Please don't tap the glass, I am soup."],
    ],
  },
  roach: {
    theme: '#43200f',
    caption: 'Fig. 2: me, behind your fridge. Poke to molt.',
    bio: [
      ['Second opinion: ', 'roach', '. I have six legs, no shame, and an uptime measured in geological eras. I survived the asteroid, the ice age and three JavaScript frameworks this morning.'],
      ['You did not find this website. You lifted something up, and I was under it.'],
    ],
  },
  devil: {
    theme: '#8c1231',
    caption: 'Fig. 3: me, in a calm meeting. Poke to molt.',
    bio: [
      ['Third opinion, delivered from behind a locked door: ', 'Tasmanian devil', '. I am small and round, and I scream at my dinner. The dinner is usually a stack trace.'],
      ['I do not have a temper. I have a very loud way of being fine.'],
    ],
  },
};
const ORDER = Object.keys(SPECIES);
let species = 'butterfly';

function molt(next = ORDER[(ORDER.indexOf(species) + 1) % ORDER.length]) {
  if (next === species) return;
  previous = frame.slice();
  species = next;
  moltedAt = performance.now();
  root.dataset.species = next;
  document.querySelector('meta[name=theme-color]').content = SPECIES[next].theme;
  $('caption').textContent = SPECIES[next].caption;
  $('bio').replaceChildren(...SPECIES[next].bio.map(([a, name, b]) => {
    const p = document.createElement('p');
    p.append(a);
    if (name) {
      const strong = document.createElement('b');
      strong.textContent = name;
      p.append(strong, b);
    }
    return p;
  }));
  for (const b of document.querySelectorAll('[data-s]')) b.setAttribute('aria-pressed', b.dataset.s === next);
  if (still.matches) render(0);
}

/* ---------- Drawing: shapes are painted tiny, then read back as characters ---------- */
const COLS = 84, ROWS = 46;
const GLYPHS = '0xdeadbe2f';
const small = document.createElement('canvas');
small.width = COLS; small.height = ROWS;
const s = small.getContext('2d', { willReadFrequently: true });
const canvas = $('creature'), c = canvas.getContext('2d');
let frame = new Uint8ClampedArray(COLS * ROWS * 4), previous = frame, moltedAt = -1e4, screamUntil = 0, fleeAt = -1e4;

const fill = (colour, path) => { s.fillStyle = colour; s.beginPath(); path(); s.fill(); };
const line = (colour, width, path) => { s.strokeStyle = colour; s.lineWidth = width; s.beginPath(); path(); s.stroke(); };
const oval = (colour, x, y, rx, ry, turn = 0) => fill(colour, () => s.ellipse(x, y, rx, ry, turn, 0, 7));
const mirrored = (draw) => { for (const side of [-1, 1]) { s.save(); s.scale(side, 1); draw(side); s.restore(); } };

const DRAW = {
  butterfly(t) {
    s.translate(0, Math.sin(t * 2) * .03);
    const flap = .68 + .32 * Math.cos(t * 3.4);
    mirrored(() => {
      s.save(); s.scale(flap, 1);
      const lower = () => { s.moveTo(.03, .05); s.bezierCurveTo(.5, -.05, .86, .2, .72, .5); s.bezierCurveTo(.62, .82, .36, .95, .26, .72); s.bezierCurveTo(.18, .5, .08, .35, .03, .2); };
      const upper = () => { s.moveTo(.03, -.12); s.bezierCurveTo(.2, -.6, .62, -.98, .92, -.88); s.bezierCurveTo(1.04, -.7, .92, -.2, .72, .02); s.bezierCurveTo(.5, .2, .2, .16, .03, .08); };
      for (const [shape, cx, cy, tint] of [[lower, .36, .36, '#ffb347'], [upper, .5, -.36, '#ff7a2b']]) {
        fill('#ffd9cc', shape);
        s.save(); s.translate(cx, cy); s.scale(.8, .8); s.translate(-cx, -cy); fill(tint, shape); s.restore();
      }
      for (const [x, y] of [[.76, -.62], [.6, -.1], [.38, -.6]]) line('#8f2f08', .035, () => { s.moveTo(.08, -.06); s.lineTo(x, y); });
      for (const [x, y] of [[.54, .52], [.32, .66]]) line('#a8480c', .035, () => { s.moveTo(.08, .12); s.lineTo(x, y); });
      oval('#8f2f08', .56, -.4, .09, .1); oval('#fff', .56, -.4, .04, .045);
      s.restore();
      line('#ffe9e2', .03, () => { s.moveTo(.02, -.36); s.quadraticCurveTo(.08, -.7, .24, -.84); });
      oval('#ffe9e2', .24, -.85, .035, .035);
    });
    oval('#ffe9e2', 0, .1, .055, .42); oval('#ffe9e2', 0, -.34, .075, .08);
  },

  roach(t) {
    const flee = (performance.now() - fleeAt) / 900;
    if (flee < 2) s.translate(0, flee < 1 ? -flee * flee * 2.6 : (2 - flee) * 2.2);
    s.rotate(Math.sin(t * 1.3) * .07);
    mirrored((side) => {
      [[-.2, -.5, .1], [.05, .12, 1.9], [.3, .72, 3.6]].forEach(([y, reach, phase]) => {
        const k = Math.sin(t * 11 + phase + side) * .06;
        line('#d98a3c', .05, () => { s.moveTo(.2, y); s.lineTo(.52, y + (reach - y) * .4 + k); s.lineTo(.76, reach + k * 1.6); s.lineTo(.88, reach + .1 + k * 1.6); });
      });
      const w = Math.sin(t * 2.6 + side) * .1;
      line('#ffd890', .026, () => { s.moveTo(.06, -.66); s.bezierCurveTo(.16, -.95, .5 + w, -1, .8 + w, -.72); });
    });
    oval('#ffdf9a', 0, -.6, .15, .12);
    oval('#c9661f', 0, .16, .33, .7);
    oval('#ea8f3a', -.09, .14, .2, .62); 
    line('#6b2c0a', .035, () => { s.moveTo(0, -.3); s.lineTo(0, .84); });
    for (const y of [.12, .34, .56]) line('#8f4312', .028, () => { s.moveTo(-.26, y - .1); s.lineTo(0, y); s.lineTo(.26, y - .1); });
    oval('#ffce73', 0, -.4, .3, .2);
    mirrored(() => { oval('#6b2c0a', .11, -.4, .07, .1, .3); oval('#2a0f02', .07, -.64, .03, .03); });
  },

  devil(t) {
    const loud = performance.now() < screamUntil;
    const open = loud ? 1 : .5 + .5 * Math.sin(t * 1.7);
    if (loud) s.translate(Math.sin(t * 60) * .035, Math.cos(t * 47) * .025);
    mirrored(() => {
      oval('#241318', .56, -.6, .25, .29, .3); oval('#ff8fa0', .56, -.57, .15, .19, .3);
    });
    oval('#241318', 0, .98, .74, .42);
    fill('#fff', () => { s.moveTo(-.5, .74); s.quadraticCurveTo(0, 1.08, .5, .74); s.lineTo(.44, .92); s.quadraticCurveTo(0, 1.26, -.44, .92); });
    oval('#241318', 0, -.08, .74, .66);
    oval('#46272f', 0, .2, .46, .44);
    mirrored(() => {
      oval('#fff', .32, -.26, .12, .11); oval('#170a0d', .29, -.25, .055, .065);
      line('#170a0d', .06, () => { s.moveTo(.16, -.34); s.lineTo(.46, -.46); });
      for (const y of [.06, .16]) line('#ffd6d6', .022, () => { s.moveTo(.4, y); s.lineTo(.94, y * 2.4 - .14); });
    });
    const h = .1 + open * .24, my = .32;
    oval('#ff3b4e', 0, my + h * .4, .36, h);
    oval('#ffb0b5', 0, my + h * .95, .17, h * .36);
    for (const x of [-.24, -.12, 0, .12, .24]) {
      const top = my + h * .4 - h * Math.sqrt(1 - (x / .36) ** 2), size = Math.abs(x) === .24 ? .17 : .08;
      fill('#fff', () => { s.moveTo(x - .055, top); s.lineTo(x + .055, top); s.lineTo(x, top + size); });
    }
    oval('#ff9aa8', 0, .06, .13, .08);
  },
};

function render(now) {
  const t = now / 1000;
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.clearRect(0, 0, COLS, ROWS);
  s.setTransform(COLS / 2.16, 0, 0, ROWS / 2.16, COLS / 2, ROWS / 2);
  s.lineCap = s.lineJoin = 'round';
  DRAW[species](t);
  frame = s.getImageData(0, 0, COLS, ROWS).data;

  const w = canvas.width / COLS, h = canvas.height / ROWS;
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.font = `700 ${h * .84}px "Martian Mono", monospace`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const change = still.matches ? 1 : (now - moltedAt) / 700;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const n = y * COLS + x, i = n * 4;
    const order = ((n * 7919) % 997) / 997;
    const px = change < order ? previous : frame;
    const alpha = px[i + 3];
    if (alpha < 60) continue;
    c.fillStyle = `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`;
    if (alpha > 150) { c.globalAlpha = .5; c.fillRect(x * w, y * h, w + .6, h + .6); }
    c.globalAlpha = 1;
    c.fillText(alpha > 150 ? GLYPHS[(x + y * 3) % 10] : '/', (x + .5) * w, (y + .54) * h);
  }
}

function size() {
  const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
  render(still.matches ? 0 : performance.now());
}
const resized = new ResizeObserver(size);
resized.observe(canvas);
document.fonts.ready.then(size);

let visible = true, last = 0;
const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
seen.observe(canvas);
(function tick(now) {
  if (visible && !still.matches && now - last > 55) { last = now; render(now); }
  requestAnimationFrame(tick);
})(performance.now());

$('tank').addEventListener('click', () => molt());
document.querySelector('.pick').addEventListener('click', (e) => { if (e.target.dataset.s) molt(e.target.dataset.s); });

/* ---------- SiteLore simulation: noisy requests fold into endpoints ---------- */
const rows = [...$('map').children];
const hits = [0, 0, 0, 0];
const pick = (n) => Math.floor(Math.random() * n);
const REQUESTS = [
  () => `GET /api/users/${100 + pick(900)}`,
  () => `GET /api/products?page=${1 + pick(40)}`,
  () => 'POST /graphql {"operationName":"GetCart"}',
  () => `POST tracker.example/collect?uid=${pick(1e6).toString(16)}`,
];
let running = !still.matches;
function request() {
  const k = [0, 0, 0, 1, 1, 2, 3, 3][pick(8)];
  const li = document.createElement('li');
  li.textContent = REQUESTS[k]();
  $('raw').append(li);
  if ($('raw').children.length > 9) $('raw').firstChild.remove();
  rows[k].querySelector('b').textContent = ++hits[k];
  rows.forEach((r, i) => r.classList.toggle('hit', i === k));
}
for (let i = 0; i < 24; i++) request();
const label = () => { $('pause').textContent = running ? 'Pause' : 'Play'; };
label();
$('pause').addEventListener('click', () => { running = !running; label(); });
setInterval(() => { if (running && !document.hidden) request(); }, 900);

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('clone').textContent);
    $('copy').textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren($('clone'));
    $('copy').textContent = 'Selected';
  }
  setTimeout(() => { $('copy').textContent = 'Copy'; }, 1600);
});

/* ---------- The prompt ---------- */
const REPO = 'https://github.com/Ali0x2f/sitelore';
const go = (id) => $(id).scrollIntoView();
const ALIASES = { devil: 'devil', 'tasmanian devil': 'devil', taz: 'devil', roach: 'roach', cockroach: 'roach', butterfly: 'butterfly' };
const COMMANDS = {
  help: () => [
    'whoami [species]   butterfly, roach or devil',
    'molt               become the next one',
    'ls                 list projects',
    'sitelore           read about SiteLore',
    'open sitelore      visit the repository',
    'lights on|off      upset the roach',
    'scream             self-explanatory',
    'clear              sweep the floor',
  ].join('\n'),
  whoami(arg) {
    if (!arg) return `Today: ${species === 'devil' ? 'Tasmanian devil' : species}. Ask again after lunch.`;
    if (!Object.hasOwn(ALIASES, arg)) return `${arg}? Flattering, but the lab only stocks butterfly, roach and devil.`;
    molt(ALIASES[arg]); go('top');
    return 'Molting. Look away, it is private.';
  },
  molt() { molt(); go('top'); return 'Old skin is in the hallway. Do not step on it.'; },
  ls: () => 'sitelore/',
  sitelore() { go('sitelore'); return 'Opening the manual.'; },
  open(arg) {
    if (arg !== 'sitelore') return 'usage: open sitelore';
    window.open(REPO, '_blank', 'noopener');
    return REPO;
  },
  lights(arg) {
    if (arg !== 'on' && arg !== 'off') return 'usage: lights on|off';
    if (arg === 'off') { delete root.dataset.lights; return 'Much better. Something just moved.'; }
    root.dataset.lights = 'on';
    if (species !== 'roach') return species === 'devil' ? 'The devil screams at the light.' : 'The butterfly has flown into the lamp.';
    fleeAt = performance.now(); go('top');
    return 'It went under the header.';
  },
  scream() { molt('devil'); screamUntil = performance.now() + 2600; go('top'); return 'AAAAAAAAAAAAAAAAAAAAAAAA\n(It is fine. This is how I say hello.)'; },
  clear() { $('out').replaceChildren(); },
  sudo: () => 'You have no power here. Neither do I. The roach has root.',
  rm: () => 'I survived an asteroid. Try harder.',
  exit: () => 'You can check out any time, but the roach is already in your bag.',
};

function print(text, className) {
  const p = document.createElement('p');
  if (className) p.className = className;
  p.textContent = text;
  $('out').append(p);
}
const past = [];
let at = 0;
function run(input) {
  const text = input.trim();
  if (!text) return;
  past.push(text); at = past.length;
  const [name, ...rest] = text.toLowerCase().split(/\s+/);
  print(text, 'said');
  $('out').lastChild.scrollIntoView({ block: 'nearest' });
  const reply = Object.hasOwn(COMMANDS, name)
    ? COMMANDS[name](rest.join(' '))
    : `${name}: not found. I checked under the fridge too. Try help.`;
  if (reply) print(reply);
  if (!['whoami', 'molt', 'sitelore', 'lights', 'scream'].includes(name) || name === 'whoami' && !rest.length)
    $('out').lastChild?.scrollIntoView({ block: 'nearest' });
}
$('prompt').addEventListener('submit', (e) => { e.preventDefault(); run($('line').value); $('line').value = ''; });
$('line').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault();
  at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
  $('line').value = past[at] ?? '';
});
$('session').addEventListener('click', (e) => { if (e.target.dataset.run) run(e.target.dataset.run); });

"use strict";

// Все тексты приходят из config.yaml через content.json и вставляются как текст, не HTML.
// Приложение лежит на обычном хостинге: гайд, счёт и доступ выдаёт бот, сюда ведут ссылки на него.

const $ = (id) => document.getElementById(id);

const TABS = [
  ["home", "Главная", "home"],
  ["guide", "Бесплатно", "gift"],
  ["course", "Курс", "book"],
  ["profile", "Профиль", "face"],
];

/* ---------- графика ---------- */

// Адреса пишем целиком: при сборке сайта к каждому добавляется версия (см. bot/web/site.py).
// [файл, ширина, высота, кадров]
const ART = {
  "robot-idle": ["art/sprites/robot-idle.png?v=11064683", 52, 62, 8],
  "robot-talk": ["art/sprites/robot-talk.png?v=605d8a38", 52, 62, 6],
  "robot-happy": ["art/sprites/robot-happy.png?v=2b3865be", 52, 62, 4],
  "robot-sad": ["art/sprites/robot-sad.png?v=c3287f92", 52, 62, 4],
  "robot-wink": ["art/sprites/robot-wink.png?v=e8d86d54", 52, 62, 4],
  "author-idle": ["art/sprites/author-idle.png?v=cc390985", 36, 66, 8],
  "author-walk": ["art/sprites/author-walk.png?v=03eaa6e9", 36, 66, 4],
  "author-wow": ["art/sprites/author-wow.png?v=3edeb2ea", 36, 66, 1],
  "author-sleep": ["art/sprites/author-sleep.png?v=8c4e4515", 56, 67, 2],
  "client-idle": ["art/sprites/client-idle.png?v=baaa3769", 36, 66, 1],
  "client-wow": ["art/sprites/client-wow.png?v=44223c30", 36, 66, 1],
  "coin-spin": ["art/sprites/coin-spin.png?v=33f283be", 11, 11, 6],
  coin: ["art/sprites/coin.png?v=bd99bbff", 11, 11, 1],
  gift: ["art/sprites/gift.png?v=8ddcef2f", 16, 11, 1],
  letter: ["art/sprites/letter.png?v=688d7b50", 16, 10, 1],
  moon: ["art/sprites/moon.png?v=f4f9f13b", 12, 11, 1],
  cloud: ["art/sprites/cloud.png?v=bc7508af", 40, 15, 1],
  "funnel-1": ["art/sprites/funnel-1.png?v=8739642a", 122, 19, 1],
  "funnel-2": ["art/sprites/funnel-2.png?v=9678f057", 102, 19, 1],
  "funnel-3": ["art/sprites/funnel-3.png?v=437068a4", 82, 19, 1],
  "funnel-4": ["art/sprites/funnel-4.png?v=9ffed7a8", 62, 19, 1],
  "funnel-5": ["art/sprites/funnel-5.png?v=3493e041", 42, 19, 1],
  "city-far": ["art/layers/city-far.png?v=ed9eb9ec", 320, 90, 1],
  "city-mid": ["art/layers/city-mid.png?v=15789c9a", 320, 69, 1],
  "city-near": ["art/layers/city-near.png?v=fed3a12b", 320, 55, 1],
  "city-lights": ["art/layers/city-lights.png?v=41616e15", 320, 55, 1],
  "mountains-far": ["art/layers/mountains-far.png?v=506177ce", 320, 94, 1],
  "mountains-near": ["art/layers/mountains-near.png?v=120ec169", 320, 54, 1],
  "pines-near": ["art/layers/pines-near.png?v=091293a4", 320, 37, 1],
  grid: ["art/scenes/grid.png?v=e028fed6", 320, 160, 1],
  room: ["art/scenes/room.png?v=6e822ea5", 320, 160, 1],
  studio: ["art/scenes/studio.png?v=945fbb77", 320, 160, 1],
  sunset: ["art/scenes/sunset.png?v=23ec8572", 320, 160, 1],
  teal: ["art/scenes/teal.png?v=5eadcf0b", 320, 160, 1],
  day: ["art/scenes/day.png?v=977654f1", 320, 160, 1],
};

// Кадры настоящих уроков: номер модуля и урока внутри него, оба как в программе.
const SHOTS = [
  [0, 1, "art/lessons/0.1.webp?v=a2b78492"],
  [1, 3, "art/lessons/1.3.webp?v=27be9eb9"],
  [1, 5, "art/lessons/1.5.webp?v=152f6bbe"],
  [2, 2, "art/lessons/2.2.webp?v=1339fcca"],
  [3, 1, "art/lessons/3.1.webp?v=317a8ae9"],
  [4, 5, "art/lessons/4.5.webp?v=313d035b"],
  [5, 1, "art/lessons/5.1.webp?v=ab634f00"],
  [5, 4, "art/lessons/5.4.webp?v=a45fc873"],
];
const TEASER = { video: "art/lessons/teaser.mp4?v=41a20ea6", poster: "art/lessons/0.1.webp?v=a2b78492" };

// Номера ячеек в icons.png
const ICONS = {
  bar: [0, 0], book: [1, 0], bot: [2, 0], cal: [3, 0], cart: [4, 0], clock: [6, 0], coin: [8, 0],
  doc: [0, 1], face: [2, 1], film: [3, 1], gift: [6, 1], home: [9, 1],
  key: [0, 2], lock: [3, 2], mail: [4, 2], msg: [7, 2],
  ok: [0, 3], pen: [2, 3], play: [4, 3], refresh: [7, 3],
  spark: [0, 4], star: [2, 4], tg: [5, 4],
};
const CHAIN_ICONS = ["play", "msg", "mail", "bot", "star"];
const MODULE_ICONS = ["spark", "film", "cal", "mail", "bot", "bar"];
const SPARKS = ["#ffe48a", "#48d8f0", "#ffffff", "#ff6f83", "#50d878"];

let data = null;
let tg = null;
let status = null;
const reported = new Set();
let tab = new URLSearchParams(location.search).get("tab") || "home";
let style = null;
let sort = "views";
let openModule = 0;
const openQuestions = new Set();

/* ---------- мелочи ---------- */

function h(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value === true) node.setAttribute(key, "");
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((child) => child != null && child !== false));
  return node;
}

function icon(name, small = false) {
  const [x, y] = ICONS[name];
  return h("span", { class: small ? "ic small" : "ic", style: `--x:${x};--y:${y}`, "aria-hidden": "true" });
}

// Стрелок и звёзд в шрифтах нет, вместо них ставим иконки.
const GLYPHS = { "→": ["play", ", затем "], "⭐": ["star", " звёзд"] };
function rich(text) {
  return String(text).split(/([→⭐])/).filter(Boolean).map((part) =>
    GLYPHS[part] ? [icon(GLYPHS[part][0], true), h("span", { class: "sr" }, GLYPHS[part][1])] : part).flat();
}

const number = (value) => value.toLocaleString("ru-RU");
const compact = (value) => new Intl.NumberFormat("ru-RU", { notation: "compact", maximumFractionDigits: 1 }).format(value);
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const mix = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - t) ** 3;

async function api(path, method) {
  const response = await fetch(path, { method, headers: { "X-Telegram-Init-Data": tg.initData } });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

// Открывает чат с ботом на нужном экране: guide, buy или buy-<id тарифа>.
function openBot(screen) {
  const url = `https://t.me/${data.app.bot}?start=${screen}`;
  if (!tg?.initData) {
    location.href = url;
    return;
  }
  tg.openTelegramLink(url);
  tg.close(); // иначе приложение останется поверх чата
}

function buy(screen) {
  report("app_buy");
  openBot(screen);
}

/* ---------- пиксельные заголовки ---------- */

// Те же условия, что в style.css. low — телефон боком: высоты мало, поэтому всё мельче и в один ряд.
const wide = matchMedia("(min-width: 900px) and (min-height: 501px)");
const low = matchMedia("(min-width: 640px) and (max-height: 500px)");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Шрифт широкий: каждая буква занимает квадрат. Берём самый крупный размер, при котором
// длинное слово помещается, а строк не больше трёх.
function fits(text, size, width) {
  const columns = Math.floor(width / size);
  let lines = 1;
  let used = 0;
  for (const { length } of text.split(/\s+/)) {
    if (length > columns) return false;
    if (used && used + 1 + length > columns) { lines += 1; used = length; }
    else used += (used ? 1 : 0) + length;
  }
  return lines <= 3;
}
const LINE = { 8: 16, 16: 24, 24: 32, 32: 40, 40: 48, 48: 56 };

function refit(node) {
  const { text, sizes, inset } = node.fit;
  const width = Math.min(document.documentElement.clientWidth, 592) - 32 - inset;
  const size = sizes.find((value) => fits(text, value, width)) || 16;
  node.style.setProperty("--fs", `${size}px`);
  node.style.setProperty("--lh", `${LINE[size]}px`);
}

function px(tag, text, { tone = "gold", sizes = [24, 16], inset = 0, id } = {}) {
  const node = h(tag, { class: `px ${tone}`, "data-t": text, id }, h("i", null, text));
  node.fit = { text, sizes, inset };
  refit(node);
  return node;
}

// «In Future: воронка, которая продаёт за тебя» → голубая строка, золото, серебро, золото.
function titleLines(title) {
  const cut = title.indexOf(": ");
  const words = (cut > 0 ? title.slice(cut + 2) : title).trim().split(/\s+/);
  const first = words.shift();
  const last = [];
  while (words.length && [...last, words[words.length - 1]].join(" ").length <= 8) last.unshift(words.pop());
  if (!last.length && words.length) last.push(words.pop());
  const big = wide.matches ? [48, 40, 32, 24, 16] : [32, 24, 16];
  const small = wide.matches ? [24, 16] : [16];
  return [
    cut > 0 && [title.slice(0, cut), "aqua", small],
    [first, "gold", big],
    words.length > 0 && [words.join(" "), "silver", small],
    last.length > 0 && [last.join(" "), "gold", big],
  ].filter(Boolean);
}

/* ---------- спрайты и движение ---------- */

let still = calm.matches; // «меньше движения»: показываем готовый кадр
let lite = false; // телефон не успевает: меньше частиц и слоёв
let S = wide.matches ? 3 : 2; // пикселей экрана в одном пикселе графики, как --s в style.css
let vh = innerHeight;

let actors = []; // всё, что движется на текущей вкладке
let effects = []; // короткие эффекты вроде искр
let measures = []; // что пересчитать при изменении размеров
let timers = new Set();
let scrollPos = 0;
let cam = 0; // прокрутка с мягким догоном
let pageEnd = 1;

function setSprite(node, name) {
  if (node.art === name) return;
  const [src, w, height, frames] = ART[name];
  const strip = node.firstChild;
  node.art = name;
  node.frames = frames;
  node.frame = 0;
  node.style.cssText += `;--w:${w};--h:${height}`;
  strip.style.width = `${frames * 100}%`;
  strip.style.backgroundImage = `url("${node.custom?.[name] || src}")`;
  strip.style.transform = "none";
}

function sprite(name, className = "") {
  const node = h("span", { class: `sp ${className}`, "aria-hidden": "true" }, h("i"));
  setSprite(node, name);
  return node;
}

function setFrame(node, frame) {
  if (node.frame === frame) return;
  node.frame = frame;
  node.firstChild.style.transform = `translateX(${(-100 * frame) / node.frames}%)`;
}

const SPEED = { "robot-talk": 9, "author-walk": 8, "author-sleep": 0.8, "coin-spin": 10 };
function tick(node, now) {
  if (node.frames === 1) return;
  if (SPEED[node.art]) return setFrame(node, Math.floor((now / 1000) * SPEED[node.art]) % node.frames);
  if (node.frames !== 8) return;
  // Последний кадр из восьми — моргание, показываем его изредка.
  if (!node.blink || now > node.blink + 140) node.blink = now + 1800 + Math.random() * 4200;
  setFrame(node, now >= node.blink - 0 && now <= node.blink + 140 ? 7 : 0);
}

const place = (node, x, y, extra = "") => { node.style.transform = `translate3d(${x * S}px, ${-y * S}px, 0)${extra}`; };

// update вызывается, только пока элемент (или его zone) на экране.
function act(el, { update, enter, leave, margin = 80 }) {
  actors.push({ el, update, enter, leave, margin, top: -1e9, bottom: 1e9, seen: false });
}

function later(ms, action) {
  const id = setTimeout(() => { timers.delete(id); action(); }, ms);
  timers.add(id);
}

function sweep(now, dt) {
  for (const actor of actors) {
    const seen = !document.hidden && actor.bottom > scrollPos - actor.margin && actor.top < scrollPos + vh + actor.margin;
    if (seen !== actor.seen) {
      actor.seen = seen;
      if (seen) actor.enter?.(); else actor.leave?.();
    }
    if (seen && !still) actor.update?.(now, dt);
  }
}

function clearStage() {
  for (const actor of actors) if (actor.seen) actor.leave?.();
  actors = [];
  effects = [];
  measures = [];
  timers.forEach(clearTimeout);
  timers = new Set();
}

function burst(host, count = 12) {
  if (still) return;
  const bits = Array.from({ length: lite ? 6 : count }, (_, index) => {
    const node = h("span", { class: "bit", "aria-hidden": "true", style: `background:${SPARKS[index % SPARKS.length]}` });
    const angle = (index / count) * Math.PI * 2 + Math.random() * 0.5;
    const force = 26 + Math.random() * 26;
    return { node, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force + 26 };
  });
  host.append(...bits.map((bit) => bit.node));
  const start = performance.now();
  effects.push((now) => {
    const t = Math.max(0, now - start) / 1000;
    if (t > 0.8) { bits.forEach((bit) => bit.node.remove()); return false; }
    for (const { node, vx, vy } of bits) {
      place(node, vx * t, vy * t - 75 * t * t);
      node.style.opacity = t > 0.6 ? 0.5 : 1;
    }
    return true;
  });
}

// Робот парит, моргает, радуется нажатию. mood меняет лицо на время.
function robot({ base = "robot-idle", tap = null } = {}) {
  const body = sprite(base);
  const fires = [h("span", { class: "fire" }), h("span", { class: "fire" })];
  const float = h("span", { class: "float", "aria-hidden": "true" }, body, fires);
  const node = h("button", { class: "robot", type: "button", "aria-label": "Робот. Нажми, чтобы его порадовать" }, float);
  const phase = Math.random() * 6;
  let jumpAt = -1e9;
  let moodId = 0;
  node.mood = (name, ms) => {
    const id = ++moodId;
    setSprite(body, name);
    if (ms) later(ms, () => { if (id === moodId) setSprite(body, base); });
  };
  node.hop = () => { jumpAt = performance.now(); };
  node.settle = (name) => { base = name; };
  node.addEventListener("click", () => {
    node.mood("robot-happy", 1400);
    node.hop();
    burst(node);
    tap?.();
  });
  act(node, { update: (now) => {
    tick(body, now);
    const t = (now - jumpAt) / 520;
    const jump = t < 1 ? Math.sin(clamp(t) * Math.PI) * 16 : 0;
    place(float, 0, Math.sin(now / 520 + phase) * 2.5 + 2.5 + jump);
    fires.forEach((fire, index) => { fire.style.transform = `scaleY(${Math.floor(now / 90 + index) % 3 ? 1 : 1.7})`; });
  } });
  return node;
}

const say = (text, photo) => h("div", { class: "say" }, photo && h("img", { src: photo, alt: "" }), h("span", null, text));

/* ---------- первый экран ---------- */

let introPlayed = false;
let greet = null;

// Строки заголовка проявляются через маску из пиксельного шума: восемь кадров от пустого до полного.
let noiseReady = false;
function makeNoise() {
  if (noiseReady) return;
  noiseReady = true;
  const canvas = h("canvas", { width: 96, height: 768 });
  const context = canvas.getContext("2d");
  for (let cell = 0; cell < 24 * 24; cell += 1) {
    const from = 1 + Math.floor(Math.random() * 7);
    context.fillRect((cell % 24) * 4, from * 96 + Math.floor(cell / 24) * 4, 4, 4);
    for (let frame = from + 1; frame < 8; frame += 1) context.fillRect((cell % 24) * 4, frame * 96 + Math.floor(cell / 24) * 4, 4, 4);
  }
  document.documentElement.style.setProperty("--noise", `url(${canvas.toDataURL()})`);
}

function heroTitle() {
  const lines = h("span", { "aria-hidden": "true" }, titleLines(data.course.title).map(([text, tone, sizes], index) => {
    const line = px("span", text, { tone, sizes });
    line.style.setProperty("--i", index);
    return line;
  }));
  if (!still && !introPlayed) {
    makeNoise();
    lines.className = "build";
    later(1400, () => { lines.className = ""; });
  }
  return h("h1", null, h("span", { class: "sr" }, data.course.title), lines);
}

function floor(...reflections) {
  return h("div", { class: "ledge", "aria-hidden": "true" }, h("div", { class: "cast" }, reflections));
}

const PILE = [[-18, 0], [-6, 0], [6, 0], [18, 0], [-12, 9], [0, 9], [12, 9]];

// Воронка: из роликов вылетают иконки, проходят пять ярусов, снизу по одной падают монеты.
function funnel(stage) {
  const tiers = [1, 2, 3, 4, 5].map((index) => sprite(`funnel-${index}`));
  const body = h("div", { class: "funnel" }, tiers);
  const reels = [["sunset", -44, 0, -190, -44], ["teal", 0, 9, -60, -60], ["day", 44, 2, -96, -20]].map(([scene, x, y, fx, fy]) => {
    const film = h("i", { style: `--fx:${fx};--fy:${fy};background-image:url("${ART[scene][0]}")` });
    return { x, y, node: h("div", { class: "reel-tile" }, h("div", { class: "film" }, film, icon("play"))) };
  });
  const pile = PILE.map(([x, y]) => {
    const coin = sprite("coin", "coin");
    coin.style.transform = `translate(calc(${x} * var(--s)), calc(${-y} * var(--s)))`;
    return coin;
  });
  const drops = Array.from({ length: 5 }, () => ({ node: h("div", { class: "drop" }), busy: false }));
  const coins = Array.from({ length: 3 }, () => ({ node: sprite("coin-spin", "coin"), busy: false }));
  const hide = (item) => { item.busy = false; item.node.style.visibility = "hidden"; };
  coins.forEach(hide);
  const mid = h("div", { class: "mid" },
    h("div", { class: "beam" }), drops.map((drop) => drop.node), coins.map((coin) => coin.node), body,
    h("div", { class: "pile" }, pile), reels.map((reel) => reel.node));

  let gap = 43;
  let top = 142;
  let room = 0;
  let high = 150;
  let saved = still ? PILE.length : 3;
  let next = 0;
  let turn = 0;
  const pulses = [];
  const showPile = () => pile.forEach((coin, index) => { coin.style.visibility = index < saved ? "visible" : "hidden"; });
  showPile();

  measures.push(() => {
    high = stage.clientHeight / S;
    gap = Math.round(clamp(high - 162, 43, 66));
    top = gap + 99;
    room = high - top;
    mid.style.setProperty("--gap", gap);
    reels.forEach((reel) => {
      reel.y0 = top + clamp(room - 46, 18, 46) + reel.y;
      reel.node.style.visibility = room >= 56 ? "visible" : "hidden";
      place(reel.node, reel.x, reel.y0);
    });
    if (still) drops.forEach((drop, index) => {
      drop.node.replaceChildren(icon(CHAIN_ICONS[index % 4]));
      place(drop.node, [-34, -12, 14, 36, 2][index], top + [4, 13, 5, 12, 22][index]);
    });
  });

  const launch = (now) => {
    const drop = drops.find((item) => !item.busy);
    if (!drop) return;
    const reel = reels[turn % reels.length];
    const fromReel = room >= 56;
    Object.assign(drop, {
      busy: true, at: now, passed: false,
      x0: fromReel ? reel.x : [-40, 26, -14, 42][turn % 4],
      y0: fromReel ? reel.y0 + 8 : top + clamp(room, 14, 40),
      x1: [-26, 8, 24, -8][turn % 4],
    });
    drop.node.replaceChildren(icon(CHAIN_ICONS[turn % 4]));
    drop.node.style.visibility = "visible";
    turn += 1;
  };

  drops.forEach(hide);
  if (still) drops.forEach((drop) => { drop.node.style.visibility = "visible"; });

  act(stage, { update: (now, dt) => {
    if (now > next) { launch(now); next = now + (lite ? 2100 : 1250); }

    reels.forEach((reel, index) => place(reel.node, reel.x, reel.y0 + Math.sin(now / 900 + index * 2) * 2));

    for (const drop of drops) {
      if (!drop.busy) continue;
      const t = (now - drop.at) / 1100;
      if (t >= 1) { hide(drop); pulses.push({ at: now, coin: false }); continue; }
      const y1 = top - 14;
      place(drop.node, mix(drop.x0, drop.x1, easeOut(t)), drop.y0 + (y1 - drop.y0) * t * t + Math.sin(t * Math.PI) * 5);
    }

    // Ярусы проседают по очереди, потом из горлышка выпадает монета.
    const push = [0, 0, 0, 0, 0];
    for (const pulse of [...pulses]) {
      const age = now - pulse.at;
      const tier = Math.floor(age / 120);
      if (tier < 5) push[tier] = 1;
      else {
        pulses.splice(pulses.indexOf(pulse), 1);
        const coin = coins.find((item) => !item.busy);
        if (!coin) continue;
        const slot = PILE[saved] || [0, 18];
        Object.assign(coin, { busy: true, x: 0, y: gap - 2, v: 0, slot, hits: 0 });
        coin.node.style.visibility = "visible";
      }
    }
    tiers.forEach((tier, index) => {
      if (tier.push === push[index]) return;
      tier.push = push[index];
      tier.style.transform = `translateY(${push[index] * S * 2}px)`;
      tier.style.filter = push[index] ? "brightness(1.2)" : "none";
    });

    for (const coin of coins) {
      if (!coin.busy) continue;
      tick(coin.node, now);
      coin.v -= 0.00052 * dt;
      coin.y += coin.v * dt;
      coin.x += (coin.slot[0] - coin.x) * clamp(dt / 140);
      if (coin.y <= coin.slot[1] + 14 && coin.v < 0) {
        coin.y = coin.slot[1] + 14;
        coin.v *= -0.46;
        coin.hits += 1;
        if (coin.hits > 2) {
          hide(coin);
          if (saved < PILE.length) saved += 1; else saved = 4; // горка собрана: часть ушла автору
          showPile();
          continue;
        }
      }
      place(coin.node, coin.x, coin.y);
    }
  } });
  return mid;
}

function snore() {
  const letters = [0, 1, 2].map(() => h("span", { class: "zz" }, "z"));
  const node = h("div", { class: "author" }, sprite("author-sleep"), letters.map((letter) => { letter.style.position = "absolute"; return letter; }));
  letters.forEach((letter, index) => { letter.style.transform = `translate(calc(${index * 5 - 14} * var(--s)), calc(${-74 - index * 11} * var(--s)))`; });
  act(node, { update: (now) => {
    tick(node.firstChild, now);
    letters.forEach((letter, index) => {
      const t = ((now / 3600) + index / 3) % 1;
      place(letter, -16 + t * 14 + Math.sin(t * 9) * 2, 68 + t * 32);
      letter.style.opacity = t < 0.12 ? 0 : t > 0.82 ? 0.35 : 1;
    });
  } });
  return node;
}

function hero() {
  const stage = h("div", { class: "stage" });
  const bot = robot();
  const cast = h("div", { class: "cast" }, bot, snore());
  const mid = funnel(stage);
  mid.setAttribute("aria-hidden", "true");
  cast.append(mid);
  // Telegram может подключиться позже: здороваемся, не перерисовывая экран.
  greet = () => {
    const user = tg?.initDataUnsafe?.user;
    if (!user || !cast.isConnected || cast.querySelector(".say")) return;
    const bubble = say(`Привет, ${user.first_name}!`, user.photo_url);
    cast.append(bubble);
    bot.mood("robot-talk", 1600);
    if (!still) later(7000, () => { bubble.classList.add("sr"); });
  };
  stage.append(floor(sprite("robot-idle", "r"), sprite("author-sleep", "a")), cast);
  const title = heroTitle();
  introPlayed = true;
  return h("header", { class: "hero full" }, title, stage);
}

/* ---------- разделы ---------- */

function gift() {
  const { guide } = data;
  const present = sprite("gift", "present");
  const bot = robot({ base: "robot-wink" });
  let seenAt = 0;
  const section = h("section", { class: "gift" },
    h("div", { class: "hand" }, bot, present),
    h("div", { class: "panel" },
      h("p", { class: "label" }, "Бесплатный гайд"),
      px("h2", guide.title, { inset: 36 }),
      h("p", { class: "lead" }, guide.intro),
      h("button", { class: "btn", type: "button", onclick: () => go("guide") }, icon("gift"), "Забрать")));
  // Робот протягивает подарок: он вылетает из рук к человеку и мягко покачивается.
  act(section, {
    margin: -120,
    enter: () => { if (!seenAt) { seenAt = performance.now(); bot.mood("robot-happy", 1500); } },
    update: (now) => {
      const t = clamp((now - seenAt) / 620);
      const out = t < 1 ? easeOut(t) * (1 + Math.sin(t * Math.PI) * 0.25) : 1;
      place(present, mix(-34, 0, out), Math.sin(t * Math.PI) * 18 + (t === 1 ? Math.sin(now / 480) * 1.5 : 0));
    },
  });
  return section;
}

// Кадры ходьбы нарисованы только для автора. Перекрашиваем их по образцу клиента, цвет в цвет.
let clientWalk = null;
async function makeClientWalk() {
  if (clientWalk !== null) return;
  clientWalk = "";
  try {
    const [from, to, walk] = ["author-idle", "client-idle", "author-walk"].map(image);
    await Promise.all([from, to, walk].map((item) => item.decode()));
    const read = (item, width) => {
      const canvas = h("canvas", { width, height: 66 });
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(item, 0, 0);
      return { canvas, context, pixels: context.getImageData(0, 0, width, 66) };
    };
    const a = read(from, 36).pixels.data;
    const b = read(to, 36).pixels.data;
    const swap = new Map();
    for (let i = 0; i < a.length; i += 4) swap.set((a[i] << 16) | (a[i + 1] << 8) | a[i + 2], [b[i], b[i + 1], b[i + 2]]);
    const { canvas, context, pixels } = read(walk, 144);
    const p = pixels.data;
    for (let i = 0; i < p.length; i += 4) {
      const color = swap.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]);
      if (color) [p[i], p[i + 1], p[i + 2]] = color;
      else if (p[i] > 180 && p[i + 1] > 130 && p[i + 2] < 60) [p[i], p[i + 1], p[i + 2]] = [238, 112, 98];
      else if (p[i + 2] > 180 && p[i] < 60) [p[i], p[i + 1], p[i + 2]] = [92, 72, 150];
    }
    context.putImageData(pixels, 0, 0);
    clientWalk = canvas.toDataURL();
  } catch (error) {
    console.warn(error); // останется клиент без походки
  }
}

// Цепочка: экран стоит на месте, прокрутка ведёт клиента от станции к станции.
function journey() {
  const { chain } = data.app;
  if (!chain.length) return false;
  const stops = chain.map((step, index) => {
    const name = index === chain.length - 1 ? "star" : CHAIN_ICONS[index % 4];
    return h("li", { class: "stop" },
      h("div", { class: "panel" }, h("h3", null, step.title), h("p", null, step.note)),
      h("span", { class: "tile" }, icon(name)));
  });
  const green = h("i");
  const cover = h("div", { class: "rail done", "aria-hidden": "true" }, green);
  const track = h("ol", { class: "track" }, h("li", { class: "rail", "aria-hidden": "true", role: "presentation" }, h("i")), stops);
  track.append(h("li", { role: "presentation", "aria-hidden": "true" }, cover));
  const client = sprite("client-idle", "client");
  const shadow = sprite("client-idle");
  const prize = sprite("coin-spin", "prize");
  const street = h("div", { class: "street", "aria-hidden": "true" }, client, prize, h("div", { class: "ledge" }, shadow));
  const section = h("section", { class: "journey full", style: `--n:${chain.length}` },
    h("div", { class: "pin" }, h("div", { class: "head" }, px("h2", "Что происходит после ролика")), track, street));

  let start = 0;
  let length = 1;
  let step = 280;
  let shown = -1;
  let movedAt = -1e9;
  let last = 0;
  let coinAt = 0;
  const mark = (current) => {
    if (current === shown) return;
    const forward = current > shown;
    shown = current;
    stops.forEach((stop, index) => {
      stop.classList.toggle("on", index < current || current === stops.length - 1);
      stop.classList.toggle("now", index === current && current !== stops.length - 1);
    });
    if (forward && current === stops.length - 1) coinAt = performance.now();
  };

  if (still) {
    mark(stops.length - 1);
    setSprite(client, "client-wow");
    return section;
  }
  prize.style.visibility = "hidden";
  measures.push(() => {
    const box = section.getBoundingClientRect();
    start = box.top + scrollY;
    length = Math.max(1, box.height - section.firstChild.offsetHeight);
    step = stops[0].offsetWidth;
  });
  act(section, {
    enter: makeClientWalk,
    update: (now) => {
      const way = clamp((cam - start) / length) * (stops.length - 1);
      const near = Math.round(way);
      // У станции путь чуть «прилипает»: есть время прочитать подпись.
      const off = way - near;
      const q = near + Math.sign(off) * 0.5 * (Math.abs(off) * 2) ** 1.7;
      if (Math.abs(q - last) > 0.0015) movedAt = now;
      last = q;
      const walking = now - movedAt < 140;
      const final = q > stops.length - 1.06;
      track.style.transform = `translate3d(${-q * step}px, 0, 0)`;
      const passed = (q / Math.max(1, stops.length - 1) - 1) * 100;
      cover.style.transform = `translate3d(${passed}%, 0, 0)`;
      green.style.transform = `translate3d(${-passed}%, 0, 0)`;
      mark(final ? stops.length - 1 : Math.min(Math.floor(q + 0.12), stops.length - 1));

      if (walking && clientWalk && !final) {
        client.custom = { "author-walk": clientWalk };
        setSprite(client, "author-walk");
        tick(client, now);
      } else setSprite(client, final ? "client-wow" : "client-idle");
      const age = (now - coinAt) / 1000;
      const leap = final && age < 0.5 ? Math.sin((age / 0.5) * Math.PI) * 9 : 0;
      place(client, 0, leap || (walking ? Math.floor(now / 125) % 2 : 0));

      prize.style.visibility = final ? "visible" : "hidden";
      if (final) {
        tick(prize, now);
        // Монета выпрыгивает из последней станции и дважды отскакивает.
        const bounce = age < 0.45 ? Math.sin((age / 0.45) * Math.PI) * 24 : age < 0.75 ? Math.sin(((age - 0.45) / 0.3) * Math.PI) * 8 : 0;
        place(prize, clamp(age / 0.45) * 12, bounce - clamp((age - 0.25) / 0.2) * 30);
      }
    },
  });
  return section;
}

// Телевизор с фрагментами уроков. Видео грузится, только когда до него доехали.
function tv() {
  const video = h("video", { muted: true, playsinline: true, loop: true, preload: "none", width: 640, height: 360, tabindex: "-1", "aria-label": "Фрагменты уроков, без звука" });
  video.muted = true;
  let wanted = !still;
  let loaded = false;
  const mark = h("span", null, "Смотреть");
  const sign = h("span", { "aria-hidden": "true" }, icon("play"));
  const button = h("button", { type: "button", onclick: () => { wanted = video.paused; load(); if (wanted) play(); else video.pause(); } }, sign, mark);
  const load = () => {
    if (loaded) return;
    loaded = true;
    video.poster = TEASER.poster;
    video.src = TEASER.video;
  };
  // Если автозапуск запрещён, остаётся обложка и кнопка.
  const play = () => { video.play()?.catch(() => {}); };
  const sync = () => { 
    mark.textContent = video.paused ? "Смотреть" : "Пауза";
    sign.replaceChildren(video.paused ? icon("play") : h("i", { class: "bars" }));
  };
  video.addEventListener("play", sync);
  video.addEventListener("pause", sync);
  const node = h("div", { class: "tv" },
    h("div", { class: "screen" }, video),
    h("div", { class: "knobs" }, h("i", { "aria-hidden": "true" }), button));
  act(node, {
    margin: 60,
    enter: () => { load(); if (wanted) play(); },
    leave: () => { video.pause(); },
  });
  return node;
}

function offer(heading, withVideo) {
  return h("section", { class: "offer" },
    withVideo && px("h2", heading),
    withVideo && tv(),
    h("div", { class: "panel" },
      withVideo ? h("h3", null, data.course.title) : px("h2", heading, { inset: 36 }),
      h("p", { class: "lead" }, data.app.summary),
      h("div", { class: "price" }, price(),
        h("button", { class: "btn blue", type: "button", onclick: () => go("course") }, "Что внутри"))));
}

function homeView() {
  const { app } = data;
  return [
    hero(),
    gift(),
    journey(),
    offer("Полный курс", true),
    app.videos.length > 0 && h("section", null,
      px("h2", "Сделано этим способом"),
      h("div", { class: "strip" }, app.videos.slice(0, 6).map(reel)),
      h("button", { class: "btn blue more", type: "button", onclick: () => go("videos") }, "Все ролики")),
    app.stats.length > 0 && h("section", null,
      px("h2", "Мои цифры"),
      h("div", { class: "stack" }, app.stats.map((stat) =>
        h("div", { class: "panel stat" },
          px("p", stat.value, { inset: 36 }), h("p", null, stat.label),
          stat.source && h("p", { class: "muted" }, stat.source))))),
    app.reviews.length > 0 && h("section", null,
      px("h2", "Отзывы учеников"),
      h("div", { class: "stack" }, app.reviews.map((review) =>
        h("figure", { class: "review" },
          sprite("client-idle"),
          h("div", { class: "say" },
            h("blockquote", null, review.text),
            h("figcaption", null, review.name)))))),
    faq(),
    footnote(),
    finale(),
  ];
}

// Конец ночи: автор просыпается, рядом собранная за ночь горка монет.
function finale() {
  const author = sprite(still ? "author-idle" : "author-sleep");
  const seat = h("div", { class: "author" }, author);
  const alarm = h("span", { class: "alarm", "aria-hidden": "true" }, "!");
  const bot = robot();
  const mid = h("div", { class: "mid", "aria-hidden": "true" }, h("div", { class: "pile" }, PILE.map(([x, y]) => {
    const coin = sprite("coin", "coin");
    coin.style.transform = `translate(calc(${x - 4} * var(--s)), calc(${-y} * var(--s)))`;
    return coin;
  })));
  const cast = h("div", { class: "cast" }, bot, seat, mid);
  const stage = h("div", { class: "stage" }, floor(), cast);
  const section = h("section", { class: "finale full" }, stage);
  let awake = still;
  if (still) cast.append(say("Доброе утро!"));
  act(seat, {
    margin: -60,
    update: (now) => {
      tick(author, now);
      if (awake || scrollPos < pageEnd - 90) return;
      awake = true;
      setSprite(author, "author-wow");
      cast.append(alarm);
      bot.mood("robot-talk", 1500);
      bot.hop();
      const bubble = say("Доброе утро!");
      cast.append(bubble);
      const start = now;
      effects.push((time) => {
        const t = (time - start) / 460;
        place(seat, 0, t < 1 ? Math.sin(clamp(t) * Math.PI) * 14 : 0);
        return t < 1;
      });
      later(1500, () => { alarm.remove(); setSprite(author, "author-idle"); bot.settle("robot-wink"); bot.mood("robot-wink"); });
    },
  });
  return section;
}

// Общее время показываем, только если каждое значение читается как минуты.
function totalTime(steps) {
  const minutes = steps.map((step) => /^\s*(\d+)\s*мин(ут[аы]?|\.)?\s*$/i.exec(step.time || "")?.[1]);
  if (!minutes.length || minutes.some((value) => !value)) return null;
  const total = minutes.reduce((sum, value) => sum + Number(value), 0);
  const word = { one: "минута", few: "минуты" }[new Intl.PluralRules("ru").select(total)] || "минут";
  return `${number(total)} ${word}`;
}

function guideView() {
  const { guide } = data;
  const total = totalTime(guide.steps);
  const levels = guide.steps.map((step, index) =>
    h("li", null,
      h("span", { class: "tile", "aria-hidden": "true" }, String(index + 1)),
      h("div", { class: "panel" }, h("h2", { style: "font:600 17px/1.35 var(--body)" }, rich(step.title)),
        step.time && h("p", { class: "time" }, icon("clock"), step.time))));
  const map = h("ol", { class: "map" }, levels);
  return [
    h("header", { class: "intro" },
      px("h1", guide.title, { sizes: wide.matches ? [32, 24, 16] : [24, 16] }),
      h("div", { class: "with-robot" }, robot({ base: "robot-idle" }),
        total && h("div", { class: "say total" }, icon("clock"), total)),
      h("p", { class: "panel lead" }, guide.intro)),
    h("section", null, map, pathDots(map, levels)),
    h("section", null,
      h("div", { class: "panel stack", style: "gap:16px" },
        h("button", { class: "btn wide", type: "button", onclick: () => openBot("guide") }, icon("tg"), "Забрать гайд"),
        h("p", { class: "muted" }, "Гайд с промптами придёт прямо в чат с ботом. Бесплатно и сразу."))),
    offer("Дальше — вся воронка целиком", false),
    footnote(),
  ];
}

// Точки между уровнями: их места считаются один раз, при прокрутке меняется только цвет.
function pathDots(map, levels) {
  const box = h("div", { "aria-hidden": "true" });
  map.append(h("li", { role: "presentation", "aria-hidden": "true", style: "display:block;position:absolute;inset:0;pointer-events:none" }, box));
  let dots = [];
  let line = [];
  let reached = -1;
  measures.push(() => {
    const origin = map.getBoundingClientRect();
    const tiles = levels.map((level) => level.firstChild.getBoundingClientRect());
    line = tiles.map((tile) => tile.top + scrollY);
    dots = [];
    for (let i = 0; i + 1 < tiles.length; i += 1) {
      const from = { x: tiles[i].left + tiles[i].width / 2 - origin.left, y: tiles[i].bottom - origin.top + 4 * S };
      const to = { x: tiles[i + 1].left + tiles[i + 1].width / 2 - origin.left, y: tiles[i + 1].top - origin.top - 4 * S };
      const turnA = levels[i].getBoundingClientRect().bottom - origin.top + 14;
      const turnB = turnA + 12;
      const points = [[from.x, from.y], [from.x, turnA], [to.x, turnB], [to.x, to.y]];
      for (let part = 0; part < 3; part += 1) {
        const [[ax, ay], [bx, by]] = [points[part], points[part + 1]];
        const count = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / (9 * S)));
        for (let k = 0; k < count; k += 1) {
          const node = h("span", { class: "dot", style: `transform:translate(${Math.round(mix(ax, bx, k / count) - 1.5 * S)}px, ${Math.round(mix(ay, by, k / count))}px)` });
          dots.push({ node, level: i });
        }
      }
    }
    box.replaceChildren(...dots.map((dot) => dot.node));
    reached = -1;
    if (still) light(levels.length);
  });
  const light = (value) => {
    if (value === reached) return;
    reached = value;
    levels.forEach((level, index) => {
      level.classList.toggle("on", index < value);
      level.firstChild.className = `tile${index < value ? " on" : index === value ? " now" : ""}`;
    });
    dots.forEach((dot) => dot.node.classList.toggle("on", dot.level < value));
  };
  act(map, { update: () => {
    const eye = scrollPos + vh * 0.52;
    light(line.filter((top) => top < eye).length);
  } });
  return null;
}

function courseView() {
  const { app, course } = data;
  return [
    h("header", null,
      px("h1", course.title, { sizes: wide.matches ? [32, 24, 16] : [24, 16] }),
      h("p", { class: "panel lead", style: "margin-top:20px" }, app.summary)),
    ...program(),
    shots(),
    app.includes.length > 0 && h("section", null,
      px("h2", "Что ты получишь"),
      h("ul", { class: "panel ticks" }, app.includes.map((item) =>
        h("li", null, icon("ok"), h("span", null, rich(item)))))),
    h("section", null,
      px("h2", course.tariffs.length > 1 ? "Тарифы" : "Тариф"),
      course.tariffs.map(sign),
      h("p", { class: "panel muted", style: "margin-top:32px" }, "Платишь один раз. Счёт и доступ пришлёт бот.")),
    faq(),
    footnote(),
  ];
}

// Модули: лестница к вершине и маршрут со списками уроков. Открыт один модуль за раз.
function program() {
  const { modules } = data.course;
  if (!modules.length) return [];
  if (openModule >= modules.length) openModule = 0;
  const art = (index) => MODULE_ICONS[index % MODULE_ICONS.length];
  const bot = robot();
  bot.tabIndex = -1;
  bot.setAttribute("aria-hidden", "true");
  let from = 0;
  let hopAt = -1e9;
  let spot = (index) => ({ x: index * 27, y: 24 + index * 9 });

  const folds = modules.map((module, index) => fold({
    key: `module-${index}`,
    open: index === openModule,
    head: [h("span", null, h("span", { class: "label no" }, `Модуль ${index}`), rich(module.title))],
    body: h("ul", { class: "inside" }, module.lessons.map((lesson) => h("li", null, h("span", null, rich(lesson))))),
    onclick: () => choose(index === openModule ? -1 : index),
    before: h("span", { class: "tile", "aria-hidden": "true" }, icon(art(index))),
    boxed: true,
  }));
  const steps = modules.map((module, index) =>
    h("button", { class: "step", type: "button", style: `--i:${index}`, "aria-label": `Модуль ${index}: ${module.title}`, "aria-expanded": String(index === openModule), "aria-controls": `module-${index}`,
      onclick: () => {
        choose(index);
        later(still ? 0 : 420, () => folds[index].scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }));
      } }, icon(art(index))));

  const paint = () => folds.forEach((item, index) => {
    item.toggle(index === openModule);
    item.firstChild.className = `tile${index === openModule ? " now" : ""}`;
    steps[index].setAttribute("aria-expanded", String(index === openModule));
  });
  let stand = Math.max(0, openModule);
  const choose = (index) => {
    openModule = index;
    paint();
    if (index < 0 || index === stand) return;
    from = stand;
    stand = index;
    hopAt = performance.now();
    bot.mood("robot-happy", 1200);
    if (index === modules.length - 1) later(430, () => burst(bot, 16));
    if (still) rest();
  };
  paint();

  const stairs = h("div", { class: "stairs", style: `--n:${modules.length}` }, steps, bot);
  const rest = () => { const { x, y } = spot(stand); place(bot, x, y); };
  measures.push(() => {
    const cell = stairs.clientWidth / S / modules.length;
    const limit = stairs.clientWidth / S - 50;
    spot = (index) => ({ x: clamp(cell * (index + 0.5) - 26, -4, limit), y: 24 + index * 9 + 2 });
    rest();
  });
  act(stairs, { update: (now) => {
    const t = clamp((now - hopAt) / 420);
    if (t >= 1 && !stairs.moving) return;
    stairs.moving = t < 1;
    const a = spot(from);
    const b = spot(stand);
    const ease = t * t * (3 - 2 * t);
    place(bot, mix(a.x, b.x, ease), mix(a.y, b.y, ease) + Math.sin(t * Math.PI) * 20);
  } });

  return [
    h("section", null, px("h2", "Программа"), stairs, h("div", { class: "base", "aria-hidden": "true" })),
    h("section", { style: "margin-top:36px" }, h("div", { class: "route" }, folds)),
  ];
}

// Кадры уроков листаются пальцем. Картинка грузится, когда до неё доехали.
function shots() {
  const { modules } = data.course;
  const items = SHOTS.filter(([module, lesson]) => modules[module]?.lessons[lesson - 1]);
  if (!items.length) return false;
  const images = [];
  const strip = h("ul", { class: "strip shots", tabindex: "0", "aria-label": "Кадры из уроков" }, items.map(([module, lesson, src]) => {
    const picture = h("img", { alt: "", width: 960, height: 540, decoding: "async" });
    images.push([picture, src]);
    return h("li", null, h("figure", { class: "shot" }, picture, h("figcaption", null, rich(modules[module].lessons[lesson - 1]))));
  }));
  let near = false;
  let width = 300;
  const load = () => {
    if (!near) return;
    const last = Math.floor((strip.scrollLeft + strip.clientWidth) / width);
    images.forEach((item, index) => { if (index <= last && !item[0].src) item[0].src = item[1]; });
  };
  measures.push(() => { width = strip.firstChild.offsetWidth + 20; load(); });
  strip.addEventListener("scroll", load, { passive: true });
  act(strip, { margin: 200, enter: () => { near = true; load(); } });
  return h("section", null, px("h2", "Кадры из уроков"), strip);
}

function sign(tariff) {
  const bulbs = [];
  const panel = h("div", { class: "panel" },
    px("h3", tariff.title, { tone: "silver", sizes: [24, 16], inset: 44 }),
    h("ul", { class: "ticks" }, tariff.includes.map((item) => h("li", null, icon("ok"), h("span", null, rich(item))))),
    sum(tariff, "", [32, 24, 16]),
    h("button", { class: "btn wide", type: "button", "aria-label": `Купить тариф «${tariff.title}»`, onclick: () => buy(`buy-${tariff.id}`) }, icon("cart"), "Купить"));
  const node = h("article", { class: "sign" }, panel);
  // Лампочки по краю вывески: места считаются при изменении размеров.
  measures.push(() => {
    bulbs.splice(0).forEach((bulb) => bulb.remove());
    const w = panel.offsetWidth;
    const high = panel.offsetHeight;
    const gap = 12 * S;
    const add = (x, y) => bulbs.push(h("span", { class: "bulb", "aria-hidden": "true", style: `left:${x}px;top:${y}px` }));
    const across = Math.floor((w - 6 * S) / gap);
    const down = Math.floor((high - 6 * S) / gap);
    for (let i = 0; i <= across; i += 1) add(2 * S + (i * (w - 6 * S)) / across, 2 * S);
    for (let i = 1; i <= down; i += 1) add(w - 4 * S, 2 * S + (i * (high - 6 * S)) / down);
    for (let i = across - 1; i >= 0; i -= 1) add(2 * S + (i * (w - 6 * S)) / across, high - 4 * S);
    for (let i = down - 1; i > 0; i -= 1) add(2 * S, 2 * S + (i * (high - 6 * S)) / down);
    bulbs.forEach((bulb, index) => bulb.classList.toggle("lit", still || index % 3 === 0));
    panel.append(...bulbs);
  });
  let phase = -1;
  act(node, { update: (now) => {
    const value = Math.floor(now / 420) % 3;
    if (value === phase) return;
    phase = value;
    bulbs.forEach((bulb, index) => bulb.classList.toggle("lit", (index + 3 - value) % 3 === 0));
  } });
  return node;
}

function videosView() {
  const styles = [...new Set(data.app.videos.map((video) => video.style))];
  // В конфиге новые ролики сверху, поэтому «сначала новые» — это исходный порядок.
  const videos = data.app.videos.filter((video) => !style || video.style === style);
  if (sort === "views") videos.sort((a, b) => b.views - a.views);
  const chip = (label, active, action) =>
    h("button", { class: "chip", type: "button", "aria-pressed": String(active), onclick: () => { action(); render(); } }, label);
  return [
    h("header", null, px("h1", "Ролики", { sizes: [32, 24] }), h("p", { class: "panel lead", style: "margin-top:20px" }, "Нажми на ролик, чтобы посмотреть его целиком")),
    h("section", { class: "stack", style: "gap:12px" },
      styles.length > 1 && h("div", { class: "chips" },
        chip(`Все ${data.app.videos.length}`, !style, () => { style = null; }),
        styles.map((name) => chip(name, style === name, () => { style = name; }))),
      h("div", { class: "chips" },
        chip("По просмотрам", sort === "views", () => { sort = "views"; }),
        chip("Сначала новые", sort === "new", () => { sort = "new"; })),
      h("div", { class: "grid" }, videos.map(reel))),
    footnote(),
  ];
}

function profileView() {
  const user = tg?.initDataUnsafe?.user;
  const access = { buyer: "Открыт", new: "Не куплен", lead: "Не куплен" }[status] || "Покажет бот";
  const bot = robot();
  bot.mood("robot-talk", 1500);
  return [
    h("header", { class: "home-room" },
      h("h1", { class: "sr" }, "Профиль"),
      h("div", { class: "talk" }, say(user ? `Привет, ${user.first_name}!` : "Привет!"), bot),
      user?.photo_url && h("img", { class: "photo", src: user.photo_url, alt: "" })),
    h("section", null,
      h("dl", { class: "panel facts" },
        h("div", null, h("span", { class: `tile${status === "buyer" ? " on" : ""}`, "aria-hidden": "true" }, icon(status === "buyer" ? "key" : "lock")),
          h("dt", null, "Доступ к курсу"), h("dd", null, access)),
        h("div", null, h("span", { class: "tile", "aria-hidden": "true" }, icon("gift")),
          h("dt", null, "Бесплатный гайд"), h("dd", null, "В чате с ботом"))),
      h("div", { class: "row", style: "margin-top:24px" },
        h("button", { class: "btn", type: "button", onclick: () => openBot("buy") }, icon("book"), "Мои уроки"),
        h("button", { class: "btn blue", type: "button", onclick: () => openBot("guide") }, icon("gift"), "Гайд"))),
    footnote(),
  ];
}

const cheapest = () => data.course.tariffs.reduce((best, tariff) => (tariff.amount < best.amount ? tariff : best));
const SIGNS = { RUB: "₽", USD: "$", EUR: "€" };

// Звёзды целые, остальные валюты приходят в копейках и центах.
const priceText = ({ amount, currency }) =>
  currency === "XTR" ? number(amount) : `${number(amount / 100)} ${SIGNS[currency] ?? currency}`;
const from = () => (data.course.tariffs.length > 1 ? "от " : "");

function sum(tariff, prefix = "", sizes = [24, 16]) {
  return h("p", { class: "sum" }, px("span", prefix + priceText(tariff), { sizes, inset: 44 }),
    tariff.currency === "XTR" && [icon("star"), h("span", { class: "sr" }, "звёзд")]);
}

const price = () => sum(cheapest(), from());

function reel(video) {
  return h("a", { class: "reel", href: video.url, target: "_blank", rel: "noopener", onclick: (event) => {
    if (!tg?.initData) return;
    event.preventDefault();
    tg.openLink(video.url);
  } },
    h("div", { class: "phone" },
      h("img", { src: `covers/${encodeURIComponent(video.cover)}`, alt: "", loading: "lazy" }),
      h("span", { class: "views" }, `${compact(video.views)} просм.`)),
    h("span", { class: "about" }, h("span", { class: "muted" }, video.style), h("h3", null, video.title)));
}

function fold({ key, open, head, body, onclick, before, boxed }) {
  const button = h("button", { class: "fold-head", type: "button", "aria-controls": key, onclick }, head, h("span", { class: "chev", "aria-hidden": "true" }, icon("play")));
  const inner = h("div", { class: "fold-body", id: key }, h("div", null, body));
  const content = [h("h3", null, button), inner];
  const node = h("div", { class: "fold" }, before, boxed ? h("div", { class: "panel" }, content) : content);
  node.toggle = (value) => {
    node.classList.toggle("open", value);
    button.setAttribute("aria-expanded", String(value));
  };
  node.toggle(open);
  return node;
}

function faq() {
  if (!data.app.faq.length) return false;
  const bot = robot();
  let target = 0;
  let shift = 0;
  const folds = data.app.faq.map((item, index) => fold({
    key: `question-${index}`,
    open: openQuestions.has(index),
    head: [h("span", null, rich(item.q))],
    body: h("p", null, rich(item.a)),
    onclick: () => {
      const open = !openQuestions.has(index);
      if (open) openQuestions.add(index); else openQuestions.delete(index);
      folds[index].toggle(open);
      if (!open) return bot.mood("robot-idle");
      // На открытый вопрос робот отвечает: подпрыгивает, говорит и подмигивает.
      bot.hop();
      bot.mood("robot-talk");
      later(1300, () => bot.mood("robot-wink", 1500));
      if (wide.matches) target = folds[index].offsetTop;
    },
  }));
  if (wide.matches && !still) act(bot, { update: (_, dt) => {
    if (Math.abs(target - shift) < 0.5) return;
    shift += (target - shift) * clamp(dt / 160);
    bot.style.transform = `translateY(${shift}px)`;
  } });
  return h("section", { class: "faq" },
    h("div", { class: "top" }, px("h2", "Частые вопросы", { inset: 116 }), bot),
    h("div", { class: "panel folds" }, folds));
}

function footnote() {
  const { documents = [], app } = data;
  if (!app.footnote && !documents.length) return false;
  return h("section", { class: "small" },
    app.footnote && h("p", { class: "panel muted" }, app.footnote),
    documents.length > 0 && tab !== "docs" && h("a", { href: "?tab=docs", onclick: (event) => { event.preventDefault(); go("docs"); } }, "Документы"));
}

// Условия, данные, возврат. Те же тексты бот присылает по /terms и /privacy.
function docsView() {
  return [
    h("header", null, px("h1", "Документы", { sizes: [32, 24] })),
    h("section", { class: "stack" }, data.documents.map((item) =>
      h("article", { class: "panel doc", id: `doc-${item.id}` },
        h("h2", null, item.title),
        item.lines.map((line) => h("p", null, line))))),
  ];
}

/* ---------- мир за страницей ---------- */

// Один canvas в мелком размере: небо, звёзды и слои рисуются пиксель в пиксель, растягивает их CSS.
const canvas = $("world");
const ctx = canvas.getContext("2d");
let W = 0;
let H = 0;
let stars = [];
let clouds = [];
let comet = null;
let nextComet = 5000;
let pointer = 0;
let lean = 0;
let ground = 0; // линия пола первого экрана
let baked = {};
let drawnAt = 0;
let dirtyWorld = true;

const images = {};
const retries = {};
function image(name) {
  if (!images[name]) {
    images[name] = new Image();
    images[name].onload = () => { dirtyWorld = true; if (still) paintStill(); };
    // Связь моргнула: пробуем ещё дважды, без слоя сцена всё равно работает.
    images[name].onerror = () => {
      retries[name] = (retries[name] || 0) + 1;
      if (retries[name] < 3) setTimeout(() => { delete images[name]; dirtyWorld = true; if (still) paintStill(); }, 2000);
    };
    images[name].src = ART[name][0];
  }
  return images[name];
}
const ready = (item) => item.complete !== false && (item.naturalWidth ?? item.width) > 0;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

function sheet(width, height, paint) {
  const node = h("canvas", { width, height });
  paint(node.getContext("2d"), node);
  return node;
}

// Небо с пиксельным растром вместо гладкого градиента, как в роликах.
function bakeSky(stops, height = H) {
  const colors = stops.map(rgb);
  const bands = 26;
  const band = Array.from({ length: bands + 2 }, (_, index) => {
    const at = clamp(index / bands) * (colors.length - 1);
    const low = Math.min(colors.length - 2, Math.floor(at));
    return colors[low].map((value, channel) => Math.round(mix(value, colors[low + 1][channel], at - low)));
  });
  return sheet(W, H, (context) => {
    const pixels = context.createImageData(W, H);
    for (let y = 0; y < H; y += 1) {
      const v = clamp(y / height) * bands;
      const low = Math.floor(v);
      for (let x = 0; x < W; x += 1) {
        const color = band[low + ((v - low) * 16 > BAYER[(y % 4) * 4 + (x % 4)] ? 1 : 0)];
        const at = (y * W + x) * 4;
        pixels.data[at] = color[0];
        pixels.data[at + 1] = color[1];
        pixels.data[at + 2] = color[2];
        pixels.data[at + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
  });
}

// Диск с точечным сиянием: солнце и ореол луны.
function bakeGlow(radius, reach, color, disc) {
  const size = reach * 2;
  return sheet(size, size, (context) => {
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
      const far = Math.hypot(x - reach + 0.5, y - reach + 0.5);
      if (disc && far <= radius) {
        context.fillStyle = y - reach < -radius * 0.2 ? "#fff6c9" : y - reach < radius * 0.4 ? "#ffe48a" : "#ffc52e";
        context.fillRect(x, y, 1, 1);
      } else if (far > radius && (1 - (far - radius) / (reach - radius)) * 9 > BAYER[(y % 4) * 4 + (x % 4)]) {
        context.fillStyle = color;
        context.fillRect(x, y, 1, 1);
      }
    }
  });
}

// Перекрашенная копия слоя: рассвет ложится на город, хвоя превращается в тень.
function tinted(name, color, strength) {
  const key = `${name}${color}${strength}`;
  const source = image(name);
  if (!ready(source)) return source;
  baked[key] ??= sheet(source.width, source.height, (context) => {
    context.drawImage(source, 0, 0);
    context.globalCompositeOperation = "source-atop";
    context.globalAlpha = strength;
    context.fillStyle = color;
    context.fillRect(0, 0, source.width, source.height);
  });
  return baked[key];
}

function tile(source, shift, y, alpha = 1) {
  if (!ready(source) || alpha <= 0) return;
  ctx.globalAlpha = alpha;
  const width = source.width;
  for (let x = -(((Math.round(shift) % width) + width) % width); x < W; x += width) ctx.drawImage(source, x, Math.round(y));
  ctx.globalAlpha = 1;
}

// Окна, которые умеют гаснуть: каждое пятно слоя city-lights живёт по своим часам.
let windows = null;
function findWindows() {
  const source = image("city-lights");
  if (windows || !ready(source)) return;
  windows = [];
  try {
    const { width, height } = source;
    const { data: p } = sheet(width, height, (context) => context.drawImage(source, 0, 0)).getContext("2d").getImageData(0, 0, width, height);
    const seen = new Set();
    for (let start = 0; start < width * height; start += 1) {
      if (!p[start * 4 + 3] || seen.has(start)) continue;
      const stack = [start];
      const box = [width, height, 0, 0];
      seen.add(start);
      while (stack.length) {
        const at = stack.pop();
        const x = at % width;
        const y = (at - x) / width;
        box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
        for (const next of [x > 0 && at - 1, x < width - 1 && at + 1, at - width, at + width]) {
          if (next !== false && next >= 0 && next < width * height && p[next * 4 + 3] && !seen.has(next)) { seen.add(next); stack.push(next); }
        }
      }
      windows.push({ x: box[0], y: box[1], w: box[2] - box[0] + 1, h: box[3] - box[1] + 1, red: p[start * 4 + 1] < 110, off: Math.random() < 0.4, next: Math.random() * 6000 });
    }
  } catch { /* окна просто горят */ }
}

function drawWindows(now, shift, y) {
  findWindows();
  for (const light of windows || []) {
    if (!still && now > light.next) {
      light.off = !light.off;
      light.next = now + (light.red ? 900 : 1500 + Math.random() * 9000);
    }
    if (!light.off) continue;
    ctx.fillStyle = light.red ? "#3c355c" : "#25235a";
    for (let x = light.x - (((Math.round(shift) % 320) + 320) % 320); x < W; x += 320) ctx.fillRect(x, Math.round(y) + light.y, light.w, light.h);
  }
}

function seedSky() {
  const count = Math.round(clamp((W * H) / 900, 50, 190));
  stars = Array.from({ length: count }, (_, index) => ({
    x: Math.floor(Math.random() * W), y: Math.floor(Math.random() ** 1.25 * H * 0.8),
    size: index % 13 === 0 ? 2 : 1, phase: Math.random() * 6.3, speed: 0.6 + Math.random() * 1.8, far: Math.random(),
  }));
  clouds = Array.from({ length: Math.ceil(W / 90) + 1 }, (_, index) => ({
    x: index * 95 + Math.random() * 50, y: H * (0.16 + 0.4 * Math.random()), speed: 1.2 + Math.random() * 2.6,
  }));
}

function drawStars(now, alpha, shift = 0) {
  const limit = lite ? stars.length / 2 : stars.length;
  for (let i = 0; i < limit; i += 1) {
    const star = stars[i];
    const glow = still ? 0.8 : 0.25 + 0.75 * Math.abs(Math.sin((now / 1000) * star.speed + star.phase));
    // Яркость меняется ступеньками, как в пиксельной игре
    ctx.globalAlpha = alpha * (Math.ceil(glow * 4) / 4) * (0.5 + star.far * 0.5);
    ctx.fillStyle = star.far > 0.75 ? "#ffffff" : "#aab6ff";
    const y = (((star.y - Math.round(shift * (0.3 + star.far * 0.5))) % H) + H) % H;
    ctx.fillRect(star.x, y, 1, 1);
    if (star.size === 2 && glow > 0.6) {
      ctx.globalAlpha *= 0.55;
      ctx.fillRect(star.x - 1, y, 3, 1);
      ctx.fillRect(star.x, y - 1, 1, 3);
    }
  }
  ctx.globalAlpha = 1;
}

function drawComet(now, alpha) {
  if (still || alpha < 0.4) return;
  if (!comet && now > nextComet) comet = { at: now, x: W * (0.25 + Math.random() * 0.7), y: H * (0.04 + Math.random() * 0.2) };
  if (!comet) return;
  const t = (now - comet.at) / 700;
  if (t > 1) { comet = null; nextComet = now + 6000 + Math.random() * 9000; return; }
  for (let k = 0; k < 11; k += 1) {
    ctx.globalAlpha = (1 - k / 11) * (1 - t) * alpha;
    ctx.fillStyle = k < 2 ? "#ffffff" : "#a9c4ff";
    ctx.fillRect(Math.round(comet.x - t * 70 + k * 2), Math.round(comet.y + t * 34 - k), 2, 1);
  }
  ctx.globalAlpha = 1;
}

function drawClouds(now, alpha, y = 0) {
  const source = image("cloud");
  if (!ready(source) || lite) return;
  for (const cloud of clouds) {
    const span = W + 60;
    const x = ((((cloud.x + (still ? 0 : (now / 1000) * cloud.speed) - lean * 4) % span) + span) % span) - 45;
    ctx.globalAlpha = alpha;
    ctx.drawImage(source, Math.round(x), Math.round(cloud.y + y));
  }
  ctx.globalAlpha = 1;
}

// Пол с отражением: перевёрнутая копия того, что стоит над линией.
function drawFloor(y, color, line) {
  if (y >= H) return;
  const depth = H - y;
  ctx.fillStyle = color;
  ctx.fillRect(0, y, W, depth);
  if (!lite) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.translate(0, y * 2);
    ctx.scale(1, -1);
    ctx.drawImage(canvas, 0, y - depth, W, depth, 0, y - depth, W, depth);
    ctx.restore();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.5;
    for (let row = y + 3; row < H; row += 3) ctx.fillRect(0, row, W, 1);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = line;
  ctx.fillRect(0, y, W, 1);
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, y + 1, W, 1);
  ctx.globalAlpha = 1;
}

const SCENES = {
  // Ночь над городом. К концу страницы она переходит в рассвет.
  home(now, way) {
    const dawn = still ? 0 : clamp((way - 0.6) / 0.4);
    baked.night ??= bakeSky(["#0a0c2c", "#15194c", "#2b2566", "#4a2f78", "#6b3580"], ground + 6);
    baked.dusk ??= bakeSky(["#281a5c", "#4c2a6b", "#763779", "#a94c70", "#c5616b", "#e08a68"], ground - 20);
    ctx.drawImage(baked.night, 0, 0);
    if (dawn > 0) { ctx.globalAlpha = dawn; ctx.drawImage(baked.dusk, 0, 0); ctx.globalAlpha = 1; }
    const dark = 1 - dawn * 0.85;
    drawStars(now, dark, cam / S / 14);
    drawComet(now, dark);

    // Линия пола совпадает с полом сцен на странице: первого экрана, улицы и финала.
    const base = ground;
    const sink = still ? 0 : way * 16;
    const pan = still ? 0 : cam / S;
    
    const moon = image("moon");
    const mx = wide.matches ? Math.round(W * 0.42) : W - 34;
    const my = Math.round(24 + insetTop / S - (still ? 0 : way * 260)); // к утру луна уходит
    baked.halo ??= bakeGlow(9, 30, "#ffe9b0");
    ctx.globalAlpha = 0.32 * (1 - dawn);
    ctx.drawImage(baked.halo, mx - 18, my - 19);
    ctx.globalAlpha = 1 - dawn;
    if (ready(moon)) ctx.drawImage(moon, mx, my, 24, 22);
    ctx.globalAlpha = 1;

    if (dawn > 0) {
      baked.sun ??= bakeGlow(24, 54, "#ffd98a", true);
      ctx.globalAlpha = clamp(dawn * 1.6);
      ctx.drawImage(baked.sun, Math.round(W * 0.5) - 54, Math.round(base - 54 - 104 * easeOut(dawn) + 30));
      ctx.globalAlpha = 1;
    }
    drawClouds(now, 0.3 + dawn * 0.4);

    const layers = [
      ["city-far", 90, 0.03, 1.5, "#8a3f7c", 0.55],
      ["city-mid", 69, 0.07, 3, "#6a3273", 0.5],
      ["city-near", 55, 0.13, 5, "#3a1f55", 0.42],
    ];
    layers.forEach(([name, high, rate, depth, color, strength], index) => {
      if (lite && index === 0) return;
      const shift = pan * rate + lean * depth + index * 37;
      const y = base - high + Math.round((2 - index) * sink * 0.5);
      tile(image(name), shift, y);
      if (name === "city-near") drawWindows(now, shift, y);
      if (dawn > 0) tile(tinted(name, color, strength), shift, y, dawn);
    });
    drawFloor(base, dawn > 0.5 ? "#2c1a4a" : "#1a1a40", dawn > 0.5 ? "#ffb482" : "#be68ce");
  },

  // Чертёж: сетка, по которой сами собой вычерчиваются рамки.
  guide(now) {
    const grid = image("grid");
    const slide = still ? 0 : Math.round(cam / S / 9) % 16;
    const y = H - 160 - Math.round(dockHeight / S) + 6;
    ctx.fillStyle = "#0a1846";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#183e7c";
    ctx.fillRect(0, y + 150, W, H);
    for (let row = -16 - slide; row < y - slide; row += 1) {
      const at = row + slide - y;
      if (at % 16) continue;
      ctx.fillStyle = at % 64 ? "#18336c" : "#23498a";
      ctx.fillRect(0, y + at, W, 1);
    }
    for (let x = -Math.round(lean * 3) - 16; x < W; x += 16) {
      ctx.fillStyle = (x + Math.round(lean * 3)) % 64 ? "#17326b" : "#23498b";
      ctx.fillRect(x, 0, 1, y);
    }
    tile(grid, lean * 3, y);
    if (still) return;
    [[18, 0.12, 46, 30, 0], [W - 76, 0.3, 58, 36, 2600], [30, 0.52, 70, 28, 5200]].forEach(([x, part, w, high, delay]) => {
      const t = ((now + delay) % 9000) / 9000;
      const draw = clamp(t / 0.45);
      const left = Math.round(x - lean * 5);
      const top = Math.round(H * part - cam / S / 7);
      ctx.globalAlpha = t > 0.8 ? (1 - t) * 5 : 0.8;
      ctx.fillStyle = "#6eaafa";
      let length = Math.floor(draw * 2 * (w + high));
      const pen = [left, top];
      for (const [dx, dy, side] of [[1, 0, w], [0, 1, high], [-1, 0, w], [0, -1, high]]) {
        const run = Math.min(length, side);
        for (let k = 0; k < run; k += 1) if (k % 4 < 2) ctx.fillRect(pen[0] + dx * k, pen[1] + dy * k, 1, 1);
        pen[0] += dx * run;
        pen[1] += dy * run;
        length -= run;
        if (length <= 0) break;
      }
      ctx.fillRect(left - 1, top - 1, 3, 3);
      ctx.fillStyle = draw < 1 ? "#ffe48a" : "#6eaafa";
      ctx.fillRect(pen[0] - 1, pen[1] - 1, 3, 3);
      ctx.globalAlpha = 1;
    });
  },

  // Подъём в горы: чем ниже прокрутка, тем выше камера, лес и хребты уходят вниз.
  course(now, way) {
    baked.violet ??= bakeSky(["#16103a", "#24164a", "#331d5b", "#503076", "#7a3f86"], H - dockHeight / S - 30);
    ctx.drawImage(baked.violet, 0, 0);
    const climb = still ? 0 : easeOut(way);
    drawStars(now, 0.9, -climb * 40);
    drawComet(now, 1);
    const moon = image("moon");
    baked.halo ??= bakeGlow(9, 30, "#ffe9b0");
    ctx.globalAlpha = 0.3;
    ctx.drawImage(baked.halo, W - 58, 39 + Math.round(climb * 14));
    ctx.globalAlpha = 1;
    if (ready(moon)) ctx.drawImage(moon, W - 40, 58 + Math.round(climb * 14), 24, 22);
    const base = H - Math.round(dockHeight / S);
    const pan = lean + climb * 6;
    drawClouds(now, 0.55, climb * 30);
    if (!lite) tile(image("mountains-far"), pan * 2 + 20, base - 116 + climb * 34);
    ctx.fillStyle = "#50307a";
    ctx.fillRect(0, Math.round(base - 22 + climb * 34), W, H);
    tile(image("mountains-near"), pan * 5 + 90, base - 62 + climb * 58);
    ctx.fillStyle = "#36225c";
    ctx.fillRect(0, Math.round(base - 8 + climb * 58), W, H);
    tile(tinted("pines-near", "#1d1144", 0.92), pan * 9, base - 34 + climb * 100);
    ctx.fillStyle = "#1a103c";
    ctx.fillRect(0, Math.round(base + climb * 100), W, H);
  },

  // Комната: лампа, полка и окно в тот же ночной город.
  profile(now) {
    const room = image("room");
    const top = Math.round(insetTop / S) - Math.round(scrollPos / S);
    ctx.fillStyle = "#2e203c";
    ctx.fillRect(0, 0, W, H);
    if (ready(room)) {
      const x = W > 320 ? Math.round((W - 320) / 2) : Math.min(0, W - 318);
      for (let copy = -2; copy <= 2; copy += 1) {
        ctx.save();
        ctx.translate(x + copy * 320 + (copy % 2 ? 320 : 0), top);
        if (copy % 2) ctx.scale(-1, 1);
        if (x + copy * 320 < W && x + copy * 320 + 320 > 0) ctx.drawImage(room, 0, 0);
        ctx.restore();
      }
      if (top > 0) { ctx.fillStyle = "#2f2147"; ctx.fillRect(0, 0, W, top); }
      if (!still) {
        // Свет в доме напротив и пылинки в воздухе
        for (let k = 0; k < 5; k += 1) if (Math.sin(now / 1700 + k * 2.4) > 0.5) {
          ctx.fillStyle = "#1b1540";
          ctx.fillRect(x + 259 + ((k * 11) % 46), top + 66 + ((k * 7) % 14), 2, 2);
        }
        ctx.fillStyle = "#ffe48a";
        for (let k = 0; k < (lite ? 6 : 14); k += 1) {
          ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(now / 900 + k));
          ctx.fillRect(Math.round((k * 37 + Math.sin(now / 2600 + k) * 9 + W) % W), Math.round((k * 23 + 150 - now / 260) % 150 + 150) % 150 + top, 1, 1);
        }
        ctx.globalAlpha = 1;
      }
    }
    const floorY = top + 160;
    ctx.fillStyle = "#3e2a38";
    ctx.fillRect(0, floorY, W, H);
    ctx.fillStyle = "#aa746e";
    ctx.fillRect(0, floorY, W, 1);
    ctx.fillStyle = "#33222f";
    for (let row = 0; floorY + row * 14 < H; row += 1) {
      ctx.fillRect(0, floorY + row * 14 + 14, W, 1);
      for (let x = (row % 2) * 34 + 12; x < W; x += 68) ctx.fillRect(x, floorY + row * 14 + 1, 1, 13);
    }
  },

  videos() {
    ctx.fillStyle = "#1a142e";
    ctx.fillRect(0, 0, W, H);
    tile(image("studio"), lean * 3, 0);
    for (let y = 160; y < H; y += 96) if (ready(image("studio"))) {
      for (let x = 0; x < W; x += 320) ctx.drawImage(image("studio"), 0, 64, 320, 96, x, y, 320, 96);
    }
  },
};

function drawWorld(now) {
  if (!W) return;
  drawnAt = now;
  dirtyWorld = false;
  ctx.imageSmoothingEnabled = false;
  (SCENES[shownTab] || SCENES.home)(now, clamp(cam / pageEnd));
}

/* ---------- размеры ---------- */

let dockHeight = 128;
let insetTop = 0;
let dirtyLayout = false;
let sizedWidth = 0;

function resize() {
  const root = document.documentElement;
  const width = root.clientWidth;
  const full = (tg?.initData && tg.viewportStableHeight) || innerHeight;
  // Адресная строка браузера то прячется, то выезжает: из-за неё сцену не перестраиваем.
  if (width !== sizedWidth || Math.abs(full - vh) > 110 || !W) {
    sizedWidth = width;
    vh = full;
    S = wide.matches ? 3 : 2;
    root.style.setProperty("--vh", `${vh}px`);
    W = Math.ceil(width / S);
    H = Math.ceil(Math.max(vh, innerHeight) / S) + 2;
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${W * S}px`;
    canvas.style.height = `${H * S}px`;
    baked = {};
    seedSky();
  }
  const dock = $("dock");
  if (!dock.hidden) dockHeight = dock.offsetHeight;
  root.style.setProperty("--dock", `${dockHeight}px`);
  insetTop = parseFloat(getComputedStyle(probe).height) || 0;
  const line = Math.round((vh - dockHeight) / S) - 14;
  if (line !== ground) { ground = line; delete baked.night; delete baked.dusk; delete baked.violet; }
}

const probe = h("div", { "aria-hidden": "true", style: "position:absolute;visibility:hidden;width:1px;height:var(--safe-top)" });
document.body.append(probe);

function layout() {
  dirtyLayout = false;
  resize();
  document.querySelectorAll(".px").forEach((node) => { if (node.fit) refit(node); });
  scrollPos = scrollY;
  measures.forEach((measure) => measure());
  for (const actor of actors) {
    const box = actor.el.getBoundingClientRect();
    actor.top = box.top + scrollPos;
    actor.bottom = box.bottom + scrollPos;
  }
  pageEnd = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  dirtyWorld = true;
  if (still) paintStill();
}

/* ---------- общий цикл ---------- */

let frameId = 0;
let lastFrame = 0;
let speed = { from: 0, frames: 0 };
let layoutAt = 0;

function frame(now) {
  frameId = requestAnimationFrame(frame);
  const dt = Math.min(now - lastFrame, 50);
  lastFrame = now;

  if (dirtyLayout && now - layoutAt > 90) { layoutAt = now; layout(); }
  const gone = scrollPos - cam;
  cam = Math.abs(gone) < 0.4 ? scrollPos : cam + gone * clamp(dt / 70);
  lean += (pointer - lean) * clamp(dt / 220);

  runWipe(now);
  sweep(now, dt);
  effects = effects.filter((effect) => effect(now));
  // Пока ничего не едет, фону хватает 24 кадров в секунду.
  if (dirtyWorld || gone || Math.abs(pointer - lean) > 0.01 || now - drawnAt > 40) drawWorld(now);

  // Первые две секунды меряем скорость и при нехватке убираем лишнее.
  if (speed && data) {
    speed.from ||= now;
    speed.frames += 1;
    if (now - speed.from > 2000) {
      lite = speed.frames / ((now - speed.from) / 1000) < 40;
      speed = null;
    }
  }
}

function run() {
  cancelAnimationFrame(frameId);
  frameId = 0;
  if (still || document.hidden) return;
  lastFrame = performance.now();
  if (speed) speed = { from: 0, frames: 0 };
  frameId = requestAnimationFrame(frame);
}

let stillAsked = false;
function paintStill() {
  if (stillAsked) return;
  stillAsked = true;
  requestAnimationFrame((now) => { stillAsked = false; drawWorld(now); sweep(now, 0); });
}

addEventListener("scroll", () => {
  scrollPos = scrollY;
  if (!still) return;
  if (shownTab === "profile") paintStill(); else sweep(0, 0);
}, { passive: true });
function askLayout() {
  if (still) requestAnimationFrame(layout); else dirtyLayout = true;
}
addEventListener("resize", askLayout);
document.addEventListener("visibilitychange", () => { sweep(performance.now(), 0); run(); });
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  addEventListener("pointermove", (event) => { pointer = (event.clientX / innerWidth - 0.5) * 2; }, { passive: true });
}
if (window.ResizeObserver) new ResizeObserver(askLayout).observe($("view"));
calm.addEventListener?.("change", () => {
  still = calm.matches;
  document.documentElement.classList.toggle("still", still);
  endWipe();
  if (data) render();
  run();
});

/* ---------- навигация ---------- */

const VIEWS = { home: homeView, guide: guideView, course: courseView, videos: videosView, profile: profileView, docs: docsView };
let shownTab = VIEWS[tab] ? tab : "home"; // что сейчас на экране: во время шторки ещё прошлая вкладка

function render() {
  clearStage();
  shownTab = tab;
  $("view").replaceChildren(...VIEWS[tab]().filter(Boolean));
  updateDock();
  layout();
  if (tab === "home") greet();
  if (tg?.initData) ["videos", "docs"].includes(tab) ? tg.BackButton.show() : tg.BackButton.hide();
  if (tab === "guide" || tab === "course") report(`app_${tab}`);
}

function updateDock() {
  $("dock").hidden = false;
  if (!$("tabs").children.length) {
    $("tabs").append(...TABS.map(([name, label, art]) => h("button", { type: "button", onclick: () => go(name) }, icon(art), label)));
    $("tabs").append(h("button", { type: "button", id: "sound", onclick: () => setSound(!soundOn) }));
    showSound();
  }
  TABS.forEach(([name], index) => {
    const button = $("tabs").children[index];
    const active = name === tab || (tab === "videos" && name === "home");
    if (active === button.hasAttribute("aria-current")) return;
    if (active) button.setAttribute("aria-current", "page"); else button.removeAttribute("aria-current");
    button.firstChild.classList.toggle("jump", active);
  });
  const tariff = cheapest();
  const text = `${from()}${priceText(tariff)}`;
  // Полная подпись помещается не на каждом экране и не с каждой ценой.
  const room = Math.min(document.documentElement.clientWidth, 592) - 64 - (tariff.currency === "XTR" ? 34 : 0);
  const label = !low.matches && `Купить курс ${text}`.length * 16 + 8 <= room ? "Купить курс" : "Купить";
  $("buy").hidden = status === "buyer";
  $("buy").setAttribute("aria-label", `Купить курс — ${text}${tariff.currency === "XTR" ? " звёзд" : ""}`);
  $("buy").replaceChildren(h("span", null, label), h("span", null, text), ...(tariff.currency === "XTR" ? [icon("star")] : []));
}

low.addEventListener?.("change", () => { if (data) updateDock(); });

let landing = 0; // куда прокрутить раздел: после «Назад» возвращаемся на то же место
function show() {
  render();
  scrollTo(0, landing);
  scrollPos = cam = scrollY;
  landing = 0;
  $("view").focus({ preventScroll: true });
}

// Пиксельная шторка: столбики закрывают экран, под ними меняется вкладка, столбики уходят.
const wipeBox = $("wipe");
const COVER = 160;
let wipe = null;

function go(name) {
  // В браузере каждый раздел — шаг в истории, и «Назад» ведёт в прошлый раздел.
  // В Telegram своя кнопка «Назад», историю там не трогаем.
  if (name !== tab && !tg?.initData) {
    const url = new URL(location);
    url.searchParams.set("tab", name);
    url.searchParams.delete("intro");
    history.replaceState({ y: scrollY }, "");
    history.pushState(null, "", url);
  }
  switchTo(name);
}

addEventListener("popstate", (event) => {
  if (!data) return;
  landing = event.state?.y || 0;
  switchTo(known(new URLSearchParams(location.search).get("tab")));
});

// Раздел из адреса. Пустого или незнакомого нет — открываем главную.
function known(name) {
  const empty = (name === "videos" && !data.app.videos.length) || (name === "docs" && !data.documents?.length);
  return VIEWS[name] && !empty ? name : "home";
}

function switchTo(name) {
  tab = name;
  updateDock();
  if (still || document.hidden || !frameId) return show();
  if (wipe) { if (wipe.swapped) show(); return; } // быстрые нажатия не запускают вторую шторку
  wipe = { at: performance.now(), swapped: false };
  wipeBox.hidden = false;
  // Если кадры вдруг остановились, вкладка всё равно откроется.
  wipe.guard = setTimeout(endWipe, 700);
}

function endWipe() {
  if (!wipe) return;
  const { swapped, guard } = wipe;
  clearTimeout(guard);
  wipe = null;
  wipeBox.hidden = true;
  if (!swapped) show();
}

function runWipe(now) {
  if (!wipe) return;
  const age = Math.max(0, now - wipe.at);
  if (!wipe.swapped && age >= COVER) {
    wipe.swapped = true;
    [...wipeBox.children].forEach((strip) => { strip.style.transform = "translateY(0)"; });
    show();
    wipe.at = performance.now() - COVER; // время сборки вкладки не съедает анимацию
    return;
  }
  const t = wipe.swapped ? age - COVER : age;
  if (wipe.swapped && t >= COVER) return endWipe();
  [...wipeBox.children].forEach((strip, index) => {
    const part = clamp((t - index * 9) / (COVER - 64));
    strip.style.transform = `translateY(${wipe.swapped ? -101 * part * part : 101 * (1 - easeOut(part))}%)`;
  });
}

/* ---------- звук ---------- */

// Без касания браузер сайту звучать не даёт, поэтому сначала тихо. Включили — запомним на этом устройстве.
// Музыка в файле — петля с запасом по краям: запас нужен, чтобы на стыке не было щелчка.
const MUSIC = { file: "art/sound/music.mp4?v=8cc16809", from: 1, length: 32 * 60 / 84, volume: 0.65 };
const SPEAKER = ["....#.......", "...##....#..", "..###.....#.", "#####..#..#.", "#####...#..#", "#####...#..#", "#####...#..#", "#####..#..#.", "..###.....#.", "...##....#..", "....#......."];
const SPEAKER_OFF = ["....#.......", "...##.......", "..###.......", "#####.#....#", "#####..#..#.", "#####...##..", "#####...##..", "#####..#..#.", "..###.#....#", "...##.......", "....#......."];
let soundOn = false;
try { soundOn = localStorage.getItem("sound") === "on"; } catch { /* звук просто будет выключен */ }
let audio = null; // AudioContext
let tune = null; // обещание с загруженной музыкой
let song = null; // что играет сейчас
let film = null; // ролик заставки, пока он на экране

function speaker(on) {
  const path = (on ? SPEAKER : SPEAKER_OFF).flatMap((row, y) => [...row].map((dot, x) => (dot === "#" ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  const box = h("span", { "aria-hidden": "true" });
  box.innerHTML = `<svg class="spk" viewBox="0 0 12 11"><path d="${path}"/></svg>`;
  return box;
}

function showSound() {
  const button = $("sound");
  if (button) {
    button.replaceChildren(speaker(soundOn), "Звук");
    button.setAttribute("aria-pressed", soundOn);
  }
  const heard = soundOn && !(film && film.muted);
  $("intro").querySelector(".hear").replaceChildren(speaker(heard), heard ? "Выключить звук" : "Включить звук");
}

function wakeAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  audio ||= new Context();
  if (audio.state !== "running" && !document.hidden) audio.resume().catch(() => {});
  return audio;
}

function loadTune() {
  tune ||= fetch(MUSIC.file)
    .then((response) => { if (!response.ok) throw new Error(response.status); return response.arrayBuffer(); })
    .then((bytes) => new Promise((done, fail) => { wakeAudio().decodeAudioData(bytes, done, fail); }))
    .catch((error) => { console.warn(error); tune = null; });
  return tune;
}

// at — с какой секунды мелодии начать: после заставки она продолжается с того же места.
async function playMusic(at = 0, fade = 1.2) {
  if (!soundOn || song || !wakeAudio()) return;
  const mine = song = {};
  const asked = performance.now();
  const buffer = await loadTune();
  if (song !== mine) return; // успели выключить
  if (!buffer) { song = null; return; }
  const source = audio.createBufferSource();
  const volume = audio.createGain();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = MUSIC.from;
  source.loopEnd = MUSIC.from + MUSIC.length;
  source.connect(volume).connect(audio.destination);
  volume.gain.setValueAtTime(0, audio.currentTime);
  volume.gain.linearRampToValueAtTime(MUSIC.volume, audio.currentTime + fade);
  source.start(0, MUSIC.from + ((at + (performance.now() - asked) / 1000) % MUSIC.length));
  mine.stop = () => {
    const now = audio.currentTime;
    volume.gain.cancelScheduledValues(now);
    volume.gain.setValueAtTime(volume.gain.value, now);
    volume.gain.linearRampToValueAtTime(0, now + 0.3);
    source.stop(now + 0.35);
  };
}

function stopMusic() {
  song?.stop?.();
  song = null;
}

function setSound(on) {
  soundOn = on;
  try { localStorage.setItem("sound", on ? "on" : "off"); } catch { /* запомнить негде */ }
  if (on) {
    wakeAudio();
    loadTune();
    if (film) film.muted = false; else playMusic();
  } else {
    if (film) film.muted = true;
    stopMusic();
  }
  showSound();
}

// Короткие 8-битные отклики на нажатия: [нота, начало, длина]
const BLIPS = {
  tab: [[660, 0, 0.05], [880, 0.05, 0.07]],
  buy: [[784, 0, 0.07], [1047, 0.07, 0.2]],
  robot: [[523, 0, 0.05], [784, 0.06, 0.05], [1175, 0.12, 0.1]],
  tap: [[587, 0, 0.05]],
};

function blip(name) {
  if (!soundOn || !wakeAudio()) return;
  const now = audio.currentTime + 0.01;
  BLIPS[name].forEach(([note, from, long]) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = "square";
    tone.frequency.value = note;
    volume.gain.setValueAtTime(0.035, now + from);
    volume.gain.exponentialRampToValueAtTime(0.0005, now + from + long);
    tone.connect(volume).connect(audio.destination);
    tone.start(now + from);
    tone.stop(now + from + long + 0.02);
  });
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a, summary");
  if (!target || target.closest("#intro")) return;
  blip(target.id === "buy" ? "buy" : target.classList.contains("robot") ? "robot" : target.closest("nav") ? "tab" : "tap");
});

// Звук включён с прошлого раза: браузер разрешит его с первым касанием.
function firstTouch(event) {
  if (!soundOn || event.target.closest?.("#sound, .hear, .skip")) return;
  wakeAudio();
  if (film) { film.muted = false; showSound(); } else playMusic();
}
for (const name of ["pointerup", "keydown"]) document.addEventListener(name, firstTouch);

document.addEventListener("visibilitychange", () => {
  if (!audio) return;
  if (document.hidden) audio.suspend().catch(() => {}); else if (soundOn) wakeAudio();
});

/* ---------- заставка ---------- */

// Герой засыпает над сообщениями, робот зовёт его из монитора, герой рассыпается на пиксели
// и оказывается внутри. Последний кадр — этот же экран, поэтому ролик тает в настоящее приложение.
// Показываем раз в сутки и только на главной. Посмотреть ещё раз: ?intro в адресе.
const INTRO = { tall: "art/intro/tall.mp4?v=0226bfd0", wide: "art/intro/wide.mp4?v=901ce4ee" };
const INTRO_PAUSE = 24 * 60 * 60 * 1000;

function introSeen() {
  if (new URLSearchParams(location.search).has("intro")) return false;
  try {
    const seen = Date.now() - Number(localStorage.getItem("intro")) < INTRO_PAUSE;
    if (!seen) localStorage.setItem("intro", Date.now());
    return seen;
  } catch {
    return true; // без памяти заставка мешала бы при каждом открытии
  }
}

function playIntro() {
  const box = $("intro");
  if (still || tab !== "home" || document.hidden || navigator.connection?.saveData || introSeen()) return;

  const [video, canvas, hear, skip] = box.children;
  let over = false;
  const close = () => {
    box.hidden = true;
    video.removeAttribute("src");
    video.load();
  };
  const leave = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    video.pause();
    film = null;
    showSound();
    playMusic(video.currentTime, 0.8);
    const ready = video.videoWidth && video.currentTime > 0.05;
    // Кадр мягко переходит в крупные пиксели, затем клетки тают вразнобой, снизу вверх.
    const cell = Math.max(14, Math.round(Math.max(innerWidth, innerHeight) / 44));
    const across = Math.ceil(innerWidth / cell);
    const down = Math.ceil(innerHeight / cell);
    canvas.width = across;
    canvas.height = down;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.fillStyle = "#0a0c2c";
    context.fillRect(0, 0, across, down);
    if (ready) {
      const zoom = Math.max(across / video.videoWidth, down / video.videoHeight);
      const [w, high] = [video.videoWidth * zoom, video.videoHeight * zoom];
      context.imageSmoothingQuality = "high";
      context.drawImage(video, (across - w) / 2, (down - high) / 2, w, high);
    }
    const picture = context.getImageData(0, 0, across, down);
    const starts = Float32Array.from({ length: across * down }, (_, index) =>
      0.35 * Math.random() + 0.3 * (1 - Math.floor(index / across) / down));
    box.classList.add("out");
    const from = performance.now();
    const fade = (now) => {
      const at = (now - from) / 1000;
      video.style.opacity = 1 - clamp(at / 0.3);
      canvas.style.opacity = clamp(at / 0.2);
      if (at > 0.2) {
        for (let index = 0; index < starts.length; index += 1) {
          const part = clamp((at - 0.2 - starts[index]) / 0.45);
          picture.data[index * 4 + 3] = 255 * (1 - part * part * (3 - 2 * part));
        }
        context.putImageData(picture, 0, 0);
      }
      if (at < 1.35) requestAnimationFrame(fade);
      else close();
    };
    requestAnimationFrame(fade);
  };

  box.hidden = false;
  let timer = setTimeout(leave, 3000); // медленный интернет: не держим на тёмном экране
  video.addEventListener("playing", () => {
    clearTimeout(timer);
    timer = setTimeout(leave, 12000);
  }, { once: true });
  video.addEventListener("ended", leave, { once: true });
  video.addEventListener("error", leave, { once: true });
  // Музыка сайта вступает под конец ролика и подхватывает его мелодию.
  video.addEventListener("timeupdate", () => {
    if (!over && !video.muted && video.currentTime > video.duration - 0.95) playMusic(video.currentTime, 0.8);
  });
  skip.addEventListener("click", leave);
  hear.addEventListener("click", () => setSound(video.muted));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") leave(); });
  film = video;
  video.muted = !soundOn;
  video.src = INTRO[innerWidth > innerHeight ? "wide" : "tall"];
  // Со звуком без касания часто нельзя: тогда начинаем тихо, кнопка включит.
  video.play()?.catch((error) => {
    if (over) return;
    if (video.muted || error.name !== "NotAllowedError") return leave();
    video.muted = true;
    showSound();
    video.play()?.catch(leave);
  });
  if (soundOn) loadTune();
  showSound();
}

/* ---------- Telegram ---------- */

// Действия для статистики владельца: каждое не чаще раза за открытие приложения.
// Работает, только когда приложение открыто с сервера самого бота.
async function report(name) {
  if (!data?.live || !tg?.initData || reported.has(name)) return;
  reported.add(name);
  try {
    status = (await api(`api/events/${name}`, "POST")).status;
    updateDock();
  } catch (error) {
    reported.delete(name);
    console.warn(error);
  }
}

async function connectTelegram() {
  tg = window.Telegram?.WebApp;
  if (!tg?.initData) return; // открыли в обычном браузере
  tg.ready();
  tg.expand();
  if (tg.isVersionAtLeast("6.1")) {
    tg.setHeaderColor("#0a0c2c");
    tg.setBackgroundColor("#0a0c2c");
  }
  if (tg.isVersionAtLeast("7.10")) tg.setBottomBarColor?.("#1b2150");
  tg.BackButton.onClick(() => go("home"));
  tg.onEvent?.("viewportChanged", (event) => { if (event?.isStateStable !== false) askLayout(); });
  await opened();
}

document.addEventListener("click", (event) => {
  if (!tg?.initData || !tg.isVersionAtLeast("6.1") || !event.target.closest("button, a")) return;
  tg.HapticFeedback?.impactOccurred("light");
});

// Telegram и тексты загружаются в любом порядке, дожидаемся обоих.
async function opened() {
  if (!data || !tg?.initData) return;
  if (shownTab === "home") greet?.();
  await report("app_open");
  if (shownTab === "profile") render(); // имя и доступ
}

$("buy").addEventListener("click", () => buy("buy"));

async function load() {
  try {
    const response = await fetch("content.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(response.status);
    data = await response.json();
  } catch (error) {
    console.error(error);
    clearStage();
    const bot = robot({ base: "robot-sad" });
    $("view").replaceChildren(h("div", { class: "fail" }, bot,
      h("div", { class: "panel", role: "alert" },
        px("h1", "Не удалось загрузить", { inset: 44 }),
        h("p", { class: "lead" }, "Проверь интернет и попробуй ещё раз"),
        h("button", { class: "btn", type: "button", onclick: load }, icon("refresh"), "Повторить"))));
    layout();
    return;
  }
  document.title = data.course.title;
  tab = known(tab);
  render();
  opened();
}

document.documentElement.classList.toggle("still", still);
resize();
if (still) paintStill();
playIntro();
run();
load();

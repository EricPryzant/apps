// The order of the test and its scoring, with no page in sight.
import { SETS } from "./pictures.js";

export const PER_LEVEL = 4;
export const TO_PASS = 3;

export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Four pictures for one size: no repeats within it, and never the same picture twice running.
export function pick(pictures, last, random = Math.random) {
  const order = shuffle(pictures, random);
  if (order[0] === last) order.push(order.shift());
  return order.slice(0, PER_LEVEL);
}

export function startEye(setId, eye, levels, known, random = Math.random) {
  const pictures = known || SETS[setId].pictures;
  return {
    setId, eye, levels, pictures, random,
    step: 0, right: 0, wrong: 0, best: null, done: false,
    queue: pick(pictures, null, random),
  };
}

export const current = (s) => s.queue[s.right + s.wrong];

// Returns the next state, so the page can keep old ones for undo.
export function answer(s, gotIt) {
  const next = { ...s, right: s.right + (gotIt ? 1 : 0), wrong: s.wrong + (gotIt ? 0 : 1) };
  if (next.right >= TO_PASS) {
    next.best = s.levels[s.step];
    if (s.step + 1 === s.levels.length) return { ...next, done: true };
    return { ...next, step: s.step + 1, right: 0, wrong: 0, queue: pick(s.pictures, current(s), s.random) };
  }
  if (next.wrong > PER_LEVEL - TO_PASS) return { ...next, done: true };
  return next;
}

// Pictures the child couldn't name when they were big would say nothing about their eyes.
export function knownPictures(setId, missed) {
  const known = SETS[setId].pictures.filter((id) => !missed.includes(id));
  return known.length >= PER_LEVEL ? known : null;
}

// "call" when an eye misses the 20/50 expected at age 3, or the eyes are two sizes apart.
export function verdict(right, left, levels) {
  const rank = (best) => (best === null ? -1 : levels.indexOf(best));
  const reachesFifty = (best) => best !== null && best <= 50;
  if (!reachesFifty(right) || !reachesFifty(left)) return "missed50";
  return Math.abs(rank(right) - rank(left)) >= 2 ? "uneven" : "fine";
}

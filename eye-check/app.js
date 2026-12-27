import { PICTURES, SETS } from "./pictures.js";
import { LEVELS, PRACTICE_LEVELS, FRAME, handheldMmPerPx, isSharp, pictureMm, screenMm } from "./sizing.js";
import { answer, current, knownPictures, PER_LEVEL, shuffle, startEye, verdict } from "./session.js";
import { cover, picture, titleOf } from "./screens.js";

const screen = document.getElementById("screen");
const buttons = document.getElementById("buttons");
const setup = { inches: 55, feet: 10, fine: 1, handheld: false };
// An iPad says it's a Mac, but only touch screens report several touch points.
const isHandheld = navigator.maxTouchPoints > 1 && Math.min(window.screen.width, window.screen.height) < 1100 &&
  matchMedia("(pointer: coarse)").matches;
const results = {}; // results.doctor.right = 40, or null when even the biggest size was too small
let keys = {};
let redraw = () => {};

const mmPerCssPx = () =>
  setup.fine * (setup.handheld
    ? handheldMmPerPx(window.screen.width, window.screen.height, window.devicePixelRatio)
    : screenMm(setup.inches) / window.innerWidth);
const mmPerPixel = () => {
  const own = mmPerCssPx() / (window.devicePixelRatio || 1);
  // Mirroring from a phone or iPad reaches the TV as 1080p at best.
  return isHandheld && !setup.handheld ? Math.max(own, screenMm(setup.inches) / 1920) : own;
};
// The biggest practice picture that fits with its frame and the buttons.
const practiceLevel = () => {
  const room = Math.min(window.innerWidth * 0.94, window.innerHeight * 0.66) * mmPerCssPx();
  const fits = PRACTICE_LEVELS.filter((level) => pictureMm(level, setup.feet) * FRAME <= room);
  return fits[0] || PRACTICE_LEVELS[PRACTICE_LEVELS.length - 1];
};
const levels = () => LEVELS.filter((level) => isSharp(level, setup.feet, mmPerPixel()));

// actions: [label, key, function, main?]
function show(html, actions, testing = false) {
  document.body.classList.toggle("testing", testing);
  screen.innerHTML = html;
  screen.scrollTop = 0;
  buttons.innerHTML = "";
  keys = {};
  for (const [label, key, run, main] of actions) {
    const button = document.createElement("button");
    button.textContent = label;
    if (main) button.className = "main";
    button.onclick = run;
    buttons.append(button);
    keys[key] = run;
    if (main) button.focus();
  }
}

addEventListener("keydown", (event) => {
  // Enter presses the focused button by itself.
  if (event.key === "Enter" && document.activeElement && document.activeElement.tagName === "BUTTON") return;
  const run = keys[event.key];
  if (run && !event.repeat) {
    event.preventDefault();
    run();
  }
});
addEventListener("resize", () => redraw());

// Keep the phone or iPad awake: nobody touches it while the child is thinking.
let awake = null;
async function stayAwake() {
  try { awake = await navigator.wakeLock.request("screen"); } catch (e) { awake = null; }
}
document.addEventListener("visibilitychange", () => { if (awake && document.visibilityState === "visible") stayAwake(); });

function whichScreen() {
  redraw = whichScreen;
  const use = (handheld) => () => {
    setup.handheld = handheld;
    setup.feet = handheld ? 5 : 10;
    setup.fine = 1;
    stayAwake();
    if (handheld) card(); else screenSize();
  };
  show(
    `<h1>Eye check</h1><p>A rough check at home for children around 3. It can't replace an eye exam.</p>` +
    `<p class="big">Which screen will the child look at?</p>`,
    [["A TV, mirrored from here", "ArrowLeft", use(false)], ["This one", "Enter", use(true), true]],
  );
}

function card() {
  redraw = card;
  const tune = (by) => () => { setup.fine *= by; card(); };
  show(
    `<h1>Check with a card</h1><p>Hold the <b>short side</b> of a credit card or driver's license against the bar. They should be the same length.</p>` +
    `<div class="bar" style="width:${53.98 / mmPerCssPx()}px"></div><p>If they aren't, make the bar longer or shorter until they are.</p>`,
    [["Shorter", "ArrowLeft", tune(1.01)], ["Longer", "ArrowRight", tune(1 / 1.01)],
     ["Back", "ArrowUp", whichScreen], ["It's right", "Enter", distance, true]],
  );
}

function screenSize() {
  redraw = screenSize;
  const change = (by) => () => { setup.inches = Math.min(120, Math.max(10, setup.inches + by)); setup.fine = 1; screenSize(); };
  show(
    `<h1>Eye check</h1><p>A rough check at home for children around 3. It can't replace an eye exam.</p>` +
    `<p>How big is the screen, corner to corner?</p><p class="big">${setup.inches} inches</p>` +
    `<p class="note">${isHandheld ? "Turn your phone or iPad sideways, and enter the TV's size." : "Showing this from a laptop? Enter the TV's size, and make this page full screen."}</p>`,
    [["Smaller", "ArrowLeft", change(-1)], ["Bigger", "ArrowRight", change(1)],
     ["43", "1", () => { setup.inches = 43; setup.fine = 1; screenSize(); }],
     ["55", "2", () => { setup.inches = 55; setup.fine = 1; screenSize(); }],
     ["65", "3", () => { setup.inches = 65; setup.fine = 1; screenSize(); }],
     ["75", "4", () => { setup.inches = 75; setup.fine = 1; screenSize(); }],
     ["Next", "Enter", () => { goFullScreen(); measure(); }, true]],
  );
}

function goFullScreen() {
  const root = document.documentElement;
  if (root.requestFullscreen) Promise.resolve(root.requestFullscreen()).catch(() => {});
}

function measure() {
  redraw = measure;
  // A foot-long bar if it fits, otherwise 6 inches.
  const inches = screenMm(setup.inches) > 500 ? 12 : 6;
  const tune = (by) => () => { setup.fine *= by; measure(); };
  show(
    `<h1>Measure this bar</h1><p>It should be exactly <b>${inches} inches</b> (${(inches * 2.54).toFixed(1)} cm) long.</p>` +
    `<div class="bar" style="width:${(inches * 25.4) / mmPerCssPx()}px"></div>` +
    `<p>If it isn't, make it longer or shorter until it is.</p>`,
    [["Shorter", "ArrowLeft", tune(1.01)], ["Longer", "ArrowRight", tune(1 / 1.01)],
     ["Back", "ArrowUp", screenSize], ["It's right", "Enter", distance, true]],
  );
}

function distance() {
  redraw = distance;
  const change = (by) => () => { setup.feet = Math.min(20, Math.max(5, setup.feet + by)); distance(); };
  const usable = levels();
  const skipped = LEVELS.filter((level) => !usable.includes(level));
  // Without 20/50 there's nothing to compare with what's expected at age 3.
  const ready = usable.includes(50);
  const warning = !ready
    ? `<p class="big">Too close for this screen to draw the small pictures sharply. Go farther back.</p>`
    : skipped.length
    ? `<p class="note">This screen isn't sharp enough for ${skipped.map((l) => "20/" + l).join(" and ")} from here, ` +
      `so the test leaves ${skipped.length > 1 ? "those" : "that"} out.</p>`
    : "";
  show(
    `<h1>Stand ${setup.feet} feet back</h1><p>Measure from the screen to the child's eyes. ${setup.handheld ? "Prop it up at their eye level, and sit beside it." : "10 feet is the usual distance."}</p>${warning}` +
    `<ul><li>${setup.handheld ? "Turn the brightness all the way up, in a normally lit room with no glare." : "Bright screen, normal room light, no glare."} Glasses stay on if they wear them.</li>` +
    `<li>The child names each picture. Any sensible name counts, as long as it's the same one each time.</li>` +
    `<li>${setup.handheld ? 'Tap "Got it" or "Missed" for them.' : 'Press the right arrow for "got it", left for "missed", up to undo.'} Don't tell them which it was.</li>` +
    `<li>Keep it a game, and stop when they've had enough. A bored child looks like a child who can't see.</li></ul>`,
    [["Closer", "ArrowLeft", change(-1)], ["Farther", "ArrowRight", change(1)], ["Back", "ArrowUp", setup.handheld ? card : measure],
     ...(ready ? [["Start practice", "Enter", () => practice("doctor"), true]] : [])],
  );
}

function practice(setId) {
  const order = shuffle(SETS[setId].pictures);
  const missed = [];
  let i = 0;
  const finish = () => firstEye(setId, knownPictures(setId, missed));
  const draw = () => {
    redraw = draw;
    const next = (gotIt) => () => {
      if (!gotIt) missed.push(order[i]);
      i += 1;
      if (i < order.length) draw(); else finish();
    };
    show(
      picture(order[i], practiceLevel(), setup.feet, mmPerCssPx(), `Practice, both eyes · ${i + 1} of ${order.length} · ${PICTURES[order[i]].name}`),
      [["Doesn't know it", "ArrowLeft", next(false)],
       ["Undo", "ArrowUp", () => { if (i > 0) { i -= 1; if (missed[missed.length - 1] === order[i]) missed.pop(); draw(); } }],
       ["Skip practice", "ArrowDown", finish],
       ["Knows it", "ArrowRight", next(true)]],
      true,
    );
  };
  draw();
}

function firstEye(setId, known) {
  results[setId] = {};
  coverScreen(setId, "right", known);
}

function coverScreen(setId, eye, known) {
  redraw = () => coverScreen(setId, eye, known);
  show(cover(eye), [["Ready", "Enter", () => testEye(startEye(setId, eye, levels(), known)), true]]);
}

function testEye(first) {
  const past = [];
  let state = first;
  const draw = () => {
    redraw = draw;
    const go = (gotIt) => () => {
      past.push(state);
      state = answer(state, gotIt);
      if (!state.done) return draw();
      results[state.setId][state.eye] = state.best;
      if (state.eye === "right") coverScreen(state.setId, "left", state.pictures);
      else resultScreen();
    };
    const shown = state.right + state.wrong + 1;
    show(
      picture(current(state), state.levels[state.step], setup.feet, mmPerCssPx(),
        `${state.eye === "right" ? "Right" : "Left"} eye · 20/${state.levels[state.step]} · ${shown} of ${PER_LEVEL} · ${PICTURES[current(state)].name}`),
      [["Missed", "ArrowLeft", go(false)],
       ["Undo", "ArrowUp", () => { if (past.length) { state = past.pop(); draw(); } }],
       ["Got it", "ArrowRight", go(true)]],
      true,
    );
  };
  draw();
}

const ADVICE = {
  fine: "Both eyes saw the 20/50 size expected at age 3, and about equally well.",
  missed50: "At least one eye missed the 20/50 size expected at age 3. Try again another day, and if it happens again, call the optometrist.",
  uneven: "One eye did clearly better than the other. Try again another day, and if it happens again, call the optometrist.",
};

function resultScreen() {
  redraw = resultScreen;
  const usable = levels();
  const text = (best) => (best === null ? `Missed 20/${usable[0]}` : `20/${best}`);
  const rows = Object.entries(results).filter(([, r]) => "left" in r);
  // The worst round decides, so a good second round can't hide a poor first one.
  const verdicts = rows.map(([, r]) => verdict(r.right, r.left, usable));
  const overall = ["missed50", "uneven", "fine"].find((v) => verdicts.includes(v));
  const today = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  show(
    `<h1>${today}</h1><table><tr><th></th><th>Right eye</th><th>Left eye</th></tr>` +
    rows.map(([id, r]) => `<tr><th>${titleOf(id)}</th><td>${text(r.right)}</td><td>${text(r.left)}</td></tr>`).join("") +
    `</table><p>${ADVICE[overall]}</p>` +
    `<p class="note">Smallest size tested: 20/${usable[usable.length - 1]}, at ${setup.feet} feet. Children's pictures tend to read a line or two better than letters, ` +
    `and the sizes here are approximate. A good result doesn't replace the next eye exam.</p>` +
    `<p class="note">Take a photo of this screen. Nothing is saved.</p>`,
    [["Start over", "ArrowLeft", () => { for (const id in results) delete results[id]; distance(); }],
     ...(results.standard ? [] : [["Do the four shapes too", "Enter", () => practice("standard"), true]])],
  );
}

if (isHandheld) whichScreen(); else screenSize();

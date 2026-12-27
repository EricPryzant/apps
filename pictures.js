// Every picture is drawn in a 100 x 100 box, black on white, with lines and gaps thick enough
// to scale down. `size` in sizing.js is the height of that box on the screen.
const line = (d, w = 8, extra = "") =>
  `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" ${extra}/>`;
const shape = (d) => `<path d="${d}" fill="#000"/>`;
const dot = (x, y, r, color = "#000") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const ring = (x, y, r, w) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#000" stroke-width="${w}"/>`;
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

export const PICTURES = {
  cake: {
    name: "Cake",
    svg:
      dot(32, 6, 5) + dot(50, 6, 5) + dot(68, 6, 5) +
      line("M32 17V46M50 17V48M68 17V46", 8) +
      line("M21 34Q5 37 5 47Q5 55 20 58Q50 64 80 58Q95 55 95 47Q95 37 79 34", 8) +
      line("M4 68Q50 84 96 68", 8) + line("M4 84Q50 104 96 84", 8),
  },
  hand: {
    name: "Hand",
    svg:
      line("M13 27L20 50M31 13L37 45M52 7L53 43M72 14L70 44", 10, ROUND) +
      line("M94 55L79 75", 12, ROUND) + line("M20 64Q42 54 68 58", 8, ROUND) +
      shape("M22 77Q44 62 62 70Q74 80 70 90Q56 100 40 98Q26 92 22 77Z"),
  },
  house: {
    name: "House",
    svg:
      shape("M72 8H84V34H72Z") + line("M4 52L50 11L96 52", 10) + line("M18 50V95H82V50", 8) +
      shape("M50 30L66 45H34Z") + line("M39 95V60H61V95", 8),
  },
  bird: {
    name: "Bird, chicken or duck",
    svg:
      ring(68, 20, 15, 8) + dot(70, 19, 4.5) + shape("M82 20L98 46L78 34Z") +
      line("M56 30C52 44 38 48 22 56", 8, ROUND) +
      line("M6 44C6 70 24 82 46 82C70 82 84 62 76 38", 8, ROUND) +
      line("M32 66C48 72 60 62 60 46", 8, ROUND) +
      line("M40 84V96H54M62 80L68 93H80", 8, ROUND),
  },
  car: {
    name: "Car or jeep",
    svg:
      ring(20, 76, 10, 9) + ring(78, 76, 10, 9) +
      line("M0 49H29L41 71H57L69 49H90", 10) + line("M33 20L26 40", 8) +
      line("M46 32L60 48", 11) + line("M97 34V62", 7),
  },
  horse: {
    name: "Horse or rider",
    svg:
      shape("M14 8L22 18L32 28L26 37L19 32L8 40L2 34L10 20Z") +
      dot(54, 8, 7) + line("M54 20L50 40L60 58", 10, 'stroke-linejoin="round"') +
      line("M50 24L36 33", 6) +
      shape("M30 40L42 44L46 62L40 74L38 98H28L31 72L24 54Z") +
      line("M21 62L10 74L19 87", 7) +
      shape("M62 42L88 42Q98 46 98 62V74H91V60L87 56L86 74L82 98H72L77 74L66 62Z") +
      line("M66 70L58 97", 8),
  },
  tree: {
    name: "Tree or Christmas tree",
    svg:
      dot(50, 7, 7) + shape("M50 18L62 33L50 28L38 33Z") +
      line("M34 47L50 38L66 47M28 63L50 51L72 63M21 80L50 65L79 80", 8) +
      shape("M50 75L62 82H38Z") + shape("M45 86H55V91H64V99H36V91H45Z"),
  },
  bear: {
    name: "Bear",
    svg:
      dot(27, 10, 10) + dot(73, 10, 10) +
      shape("M50 6Q72 6 72 25Q72 43 50 43Q28 43 28 25Q28 6 50 6Z") +
      dot(41, 21, 4, "#fff") + dot(59, 21, 4, "#fff") +
      '<path d="M44 30H56L50 37Z" fill="#fff"/>' +
      shape("M50 51L36 45V57ZM50 51L64 45V57Z") +
      line("M26 54L11 63M74 54L89 63", 13, ROUND) +
      shape("M33 62Q50 54 67 62Q72 74 64 84Q50 90 36 84Q28 74 33 62Z") +
      dot(50, 67, 3.6, "#fff") + dot(50, 78, 3.6, "#fff") +
      line("M27 85L17 93M73 85L83 93", 13, ROUND),
  },
  plane: {
    name: "Plane",
    svg:
      shape("M4 42Q8 32 20 34L38 40L70 6H82L64 47L78 51L90 36H98L94 56L99 70H92L80 63L58 59L66 96H56L34 55L14 51Q4 50 4 42Z"),
  },
  plainHouse: { name: "House", svg: line("M50 9L91 42V93H9V42Z", 14, 'stroke-linejoin="miter"') },
  apple: {
    name: "Apple or heart",
    svg: line("M50 24C38 4 8 10 8 42C8 72 24 93 38 93C45 93 46 87 50 87C54 87 55 93 62 93C76 93 92 72 92 42C92 10 62 4 50 24Z", 14),
  },
  circle: { name: "Circle or ball", svg: ring(50, 50, 43, 14) },
  square: { name: "Square or box", svg: line("M12 12H88V88H12Z", 14) },
};

export const SETS = {
  doctor: {
    title: "Doctor's pictures",
    pictures: ["cake", "hand", "house", "bird", "car", "horse", "tree", "bear", "plane"],
  },
  standard: { title: "Four standard shapes", pictures: ["plainHouse", "apple", "circle", "square"] },
};

export const svg = (id, height) =>
  `<svg viewBox="0 0 100 100" width="${height}" height="${height}" style="overflow:visible" ` +
  `role="img" aria-label="${PICTURES[id].name}">${PICTURES[id].svg}</svg>`;

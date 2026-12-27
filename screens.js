// What's on screen, as HTML. The page and the videos both draw from here.
import { svg, SETS } from "./pictures.js";
import { pictureMm } from "./sizing.js";

// A picture with a bar on each side, half a picture away, like the frames in children's screening
// books: a lone picture is easier to see than one with neighbours, which can hide a lazy eye.
export function framed(id, level, feet, mmPerCssPx) {
  const h = pictureMm(level, feet) / mmPerCssPx;
  const gap = h / 2, thick = h / 7, far = -(gap + thick);
  const side = (css) => `<i style="${css}"></i>`;
  return (
    `<div class="framed" style="width:${h}px;height:${h}px">${svg(id, h)}` +
    side(`left:0;width:${h}px;top:${far}px;height:${thick}px`) +
    side(`left:0;width:${h}px;bottom:${far}px;height:${thick}px`) +
    side(`top:0;height:${h}px;left:${far}px;width:${thick}px`) +
    side(`top:0;height:${h}px;right:${far}px;width:${thick}px`) +
    `</div>`
  );
}

export const picture = (id, level, feet, mmPerCssPx, tag) =>
  framed(id, level, feet, mmPerCssPx) + `<div class="tag">${tag}</div>`;

export const cover = (eye, extra = "") => {
  const other = eye === "right" ? "left" : "right";
  return (
    `<h1>Cover the ${other.toUpperCase()} eye</h1><p class="big">Testing the ${eye} eye</p>` +
    `<p>That's the child's own ${other}. Use a sticky patch, or tissue taped under glasses. ` +
    `A hand lets them peek.</p>${extra}`
  );
};

export const titleOf = (setId) => SETS[setId].title;

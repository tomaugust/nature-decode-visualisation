// Step 10, Call to action: the cube turns face-on and splits down the middle. The two halves, smaller, slide
// apart over two cards: help us fill the cube (left: the recording apps) and explore the data yourself
// (right: the NBN Atlas). The page stays light, so the finale that follows can still fade it to black while
// the cubes fly to the logo; the finale starts from wherever the cubes are, here the two halves.
// Back rejoins the halves into the cube of the conclusion.

import { CUBE, CTA, DURATIONS } from '../config.js';
import { arrangement, cubeFrame } from '../layout.js';

// Where every cube goes in this step (in the order of `cube.cubes`): { x, y, z, scale }, in the world and
// face-on. The cube is cut by time (the columns left and right of the middle); on an odd size the middle
// column is cut again by location, and its last cells are shared between the halves by species, so
// the cut is as near the middle as it can be. (The data is sparse and has more records later on, so the
// right half has more cubes than the left.) Each half is shrunk to `CTA.halfHeight` of the stage
// and put over the middle of its half of the stage, `CTA.centreY` of the way down.
// `stage` is { width, height, unitsPerPixel } from scene.stage().
export function ctaTargets({ cube, cubeCentre, stage }) {
  const cells = arrangement(cube.cubes, cube.displayOrder, cube.size);
  const { centreY, edge } = cubeFrame(cube.size);
  const middle = (cube.size - 1) / 2;
  const rank = [];
  cube.displayOrder.forEach((species, bottomToTop) => { rank[species] = bottomToTop; });
  const side = cube.cubes.map((c) => {
    if (c.time !== middle) return c.time < middle ? -1 : 1;
    if (c.location !== middle) return c.location < middle ? -1 : 1;
    return rank[c.species] % 2 ? -1 : 1;
  });
  const shrink = Math.min(1, (CTA.halfHeight * stage.height * stage.unitsPerPixel) / edge);
  const upp = stage.unitsPerPixel;
  const targets = new Array(cube.cubes.length);
  for (const sign of [-1, 1]) {
    const mine = cells.map((_, i) => i).filter((i) => side[i] === sign);
    const xs = mine.map((i) => cells[i].x);
    const meanX = (Math.min(...xs) + Math.max(...xs)) / 2; // the middle of the half's width
    const x0 = sign * (stage.width / 4) * upp;
    const y0 = cubeCentre + (0.5 - CTA.centreY) * stage.height * upp;
    for (const i of mine) {
      targets[i] = {
        x: x0 + (cells[i].x - meanX) * shrink,
        y: y0 + (cells[i].y - centreY) * shrink,
        z: cells[i].z * shrink,
        scale: shrink,
      };
    }
  }
  return targets;
}

export const ctaStep = {
  async enter(ctx) {
    const { field, scene, frame, rotation, cta } = ctx;
    rotation.setTarget({ yaw: 0, pitch: 0 }); // square on to the camera, as the finale will want it
    await Promise.all([
      frame?.fadeTo(0, 1),
      frame?.hideFaceTitles(0.4),
      scene?.setView('face', DURATIONS.cta),
      field.flyTo(ctaTargets({ ...ctx, stage: scene.stage() }), { seconds: DURATIONS.cta }),
    ]);
    await cta.fadeTo(1, DURATIONS.ctaFade);
  },

  // Back to the conclusion: the cards fade out, the halves rejoin into the cube, which turns to its
  // resting angle with its frame.
  async reverse(ctx) {
    const { cube, field, scene, frame, rotation, cta } = ctx;
    await cta.fadeTo(0, 0.4);
    rotation.setTarget({ yaw: CUBE.yaw, pitch: CUBE.tilt });
    const cells = arrangement(cube.cubes, cube.displayOrder, cube.size).map((c) => ({ ...c, scale: 1 }));
    await Promise.all([
      field.flyTo(cells, { seconds: DURATIONS.ctaBack }),
      frame?.fadeBoxTo(1, DURATIONS.ctaBack / 2),
      scene?.setView('cube', DURATIONS.ctaBack),
    ]);
  },
};

// Step 8, Finale: the page fades to black while the cubes fly to the dots of the UKCEH logo symbol,
// turning into flat white discs; 26 of them become the 26 dots, and the rest shrink to nothing on
// the way. Then the logo lock-up, with its tagline, fades in over the dots, exactly on top of them.
// It starts from wherever the cubes are: the two halves of the call to action. Back takes the cubes back to them.

import { DURATIONS, speciesColour } from '../config.js';
import { ctaTargets } from './cta.js';
import { finaleTargets, logoLayout } from '../finale.js';
import logoDots from '../logoDots.js';

export const finaleStep = {
  async enter(ctx) {
    const { cube, field, scene, frame, rotation, logo } = ctx;
    rotation.setTarget({ yaw: 0, pitch: 0 }); // square on to the camera, as in the call to action
    const stage = scene.stage();
    const layout = logoLayout({ stage, image: logoDots.image, dots: logoDots.dots, unitsPerPixel: stage.unitsPerPixel });
    const here = field.capture().map((c) => ({ x: c.p.x, y: c.p.y - ctx.cubeCentre }));
    const chosen = finaleTargets(here, layout);
    const removed = chosen.map((t, i) => (t.removed ? i : -1)).filter((i) => i >= 0);
    const targets = chosen.map((t) => (t.removed ? undefined : { x: t.x, y: ctx.cubeCentre + t.y, z: 0, scale: t.scale }));
    ctx.finaleLayout = layout;
    logo.place(layout.rect);
    // First the cubes that are not needed fade away, then the rest fly to the dots.
    await Promise.all([ctx.cta?.fadeTo(0, DURATIONS.finaleFade), field.fadeOut(removed, DURATIONS.finaleFade)]);
    await Promise.all([
      ctx.setTheme('dark', DURATIONS.finale),
      field.blendTo((i) => speciesColour(cube.cubes[i].species), 1, DURATIONS.finale / 3),
      frame?.fadeTo(0, 1),
      frame?.hideFaceTitles(0.4),
      scene?.setView('face', DURATIONS.finale), // from the conclusion's view the camera also squares up
      field.flyTo(targets, { seconds: DURATIONS.finale, morph: 1, glow: 1 }),
    ]);
    await logo.fadeTo(1, DURATIONS.logoFade);
    field.setVisible(false); // the lock-up has taken over from the cubes
  },

  // Back to the call to action: the lock-up fades out, the cubes appear where the dots were and fly back to
  // the two halves, the page fades to white and the cards fade in.
  async reverse(ctx) {
    const { cube, field, scene, logo, cta } = ctx;
    field.setVisible(true);
    await logo.fadeTo(0, 0.5);
    const halves = ctaTargets({ ...ctx, stage: scene.stage() });
    await Promise.all([
      ctx.setTheme('light', DURATIONS.finaleBack),
      field.flyTo(halves, { seconds: DURATIONS.finaleBack, morph: 0, glow: 0 }),
      field.blendTo((i) => speciesColour(cube.cubes[i].species), 1, DURATIONS.finaleBack),
    ]);
    await cta?.fadeTo(1, DURATIONS.ctaFade);
  },
};

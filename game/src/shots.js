// The screenshot scenes behind ?shot=start|play|lantern|end. Each one plays the real rules
// forward from a fresh world by clicking the real hotspots in order, so the frame is what a
// short game really looks like — and the same seed always gives the same frame.

import { HOTSPOTS } from './config.js';

function hotspot(world, id) {
  return HOTSPOTS.find((hot) => hot.id === id);
}

function click(world, id) {
  world.clickHotspot(hotspot(world, id), world.inventory.selectedId());
}

/**
 * Set `world` to the named scene and return the dialogue the frame should show.
 * start: the study as you find it, Mara's first line. play: key taken, drawer open, wick in
 * hand. lantern: the wall lantern lit, Mara waiting. end: the lamp is lit, dawn breaking.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    click(world, 'key');
    click(world, 'drawer');
    click(world, 'drawer');
  } else if (name === 'lantern') {
    click(world, 'key');
    click(world, 'drawer');
    click(world, 'drawer');
    click(world, 'lantern');
  } else if (name === 'end') {
    click(world, 'key');
    click(world, 'drawer');
    click(world, 'drawer');
    click(world, 'lantern');
    click(world, 'mara');
  }
  return world.state.dialogue;
}

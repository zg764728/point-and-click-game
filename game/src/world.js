// The world: one room, one story, five steps. Every click goes through here, so the rules live
// in one place: take the key, unlock the drawer, take the wick, light the lantern, give it to
// Mara. Nothing here reads the clock or rolls dice — the same clicks always give the same game.

import { HOTSPOTS } from './config.js';
import { MARA_LINES, STAGES, lineFor, EXAMINE } from './dialogue.js';
import { createInventory } from './inventory.js';

export const EVENT_PICKUP = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_LIGHT = 4;
export const EVENT_ENDING = 8;

export function createWorld() {
  const inventory = createInventory();
  const state = {
    stage: STAGES.INTRO,
    hasKey: false,
    drawerOpen: false,
    hasWick: false,
    lanternLit: false,
    ending: false,
    catPurrs: 0,
    examineCount: 0,
    dialogue: 'Mara: "The storm is coming, and the great lamp is dark. My old knees will not climb the tower tonight — but yours might."',
    speaker: 'Mara',
  };

  function say(text, speaker) {
    state.dialogue = text;
    state.speaker = speaker || 'You';
  }

  /** The hotspot under a logical point, or null. Smaller hotspots win over bigger ones. */
  function hotspotAt(x, y) {
    for (let index = 0; index < HOTSPOTS.length; index += 1) {
      const hot = HOTSPOTS[index];
      if (x >= hot.x && x <= hot.x + hot.width && y >= hot.y && y <= hot.y + hot.height) return hot;
    }
    return null;
  }

  function useKeyOnDrawer() {
    state.drawerOpen = true;
    state.stage = STAGES.DRAWER_OPEN;
    say('The brass key turns with a rusty click. Inside the drawer, folded in oilcloth, lies a spare wick.', 'You');
    return EVENT_UNLOCK;
  }

  function takeWick() {
    state.hasWick = true;
    inventory.add('wick');
    state.stage = STAGES.WICK_TAKEN;
    say('You take the spare wick. It smells faintly of lamp oil and old paper.', 'You');
    return EVENT_PICKUP;
  }

  function lightLantern() {
    state.lanternLit = true;
    state.stage = STAGES.LANTERN_LIT;
    say('The wick catches. The lantern burns warm and steady — the first true light of the night.', 'You');
    return EVENT_LIGHT;
  }

  function giveLantern() {
    state.ending = true;
    state.stage = STAGES.ENDING;
    say('Mara takes the lantern, climbs the tower stair, and the great lamp wakes. The beam sweeps the storm — every ship will find its way home.', 'Mara');
    return EVENT_ENDING;
  }

  /**
   * Click a hotspot. The selected inventory item, if any, is tried first (use key on drawer,
   * wick on lantern, lantern on Mara); otherwise the hotspot answers for itself.
   */
  function clickHotspot(hot, selectedId) {
    if (state.ending) {
      reset();
      return 0;
    }
    let events = 0;
    if (hot.id === 'key' && !state.hasKey) {
      state.hasKey = true;
      inventory.add('key');
      state.stage = STAGES.KEY_TAKEN;
      say('You lift the brass key off its nail. It is warm from the fire, and heavier than it looks.', 'You');
      return EVENT_PICKUP;
    }
    if (hot.id === 'drawer') {
      if (!state.drawerOpen) {
        if (state.hasKey) return useKeyOnDrawer();
        say('Locked. The keyhole is shaped like a little gull, and the drawer will not budge.', 'You');
        return 0;
      }
      if (!state.hasWick) return takeWick();
      say('The drawer stands open and empty now, its oilcloth folded neatly aside.', 'You');
      return 0;
    }
    if (hot.id === 'lantern') {
      if (!state.lanternLit) {
        if (state.hasWick || selectedId === 'wick') return lightLantern();
        say(lineFor(EXAMINE.lantern, 0), 'You');
        return 0;
      }
      say(lineFor(EXAMINE.lantern, 1), 'You');
      return 0;
    }
    if (hot.id === 'mara') {
      if (state.lanternLit && !state.ending) return giveLantern();
      say(MARA_LINES[Math.min(state.stage, MARA_LINES.length - 1)], 'Mara');
      return 0;
    }
    if (hot.id === 'cat') {
      state.catPurrs += 1;
      say(state.catPurrs > 1
        ? 'Barnacle purrs louder, a small engine of contentment, and goes back to sleep.'
        : lineFor(EXAMINE.cat, state.lanternLit ? 1 : 0), 'You');
      return 0;
    }
    if (hot.id === 'window' || hot.id === 'portrait' || hot.id === 'bookshelf') {
      state.examineCount += 1;
      const table = EXAMINE[hot.id];
      say(lineFor(table, state.ending || state.lanternLit ? 1 : 0), 'You');
      return 0;
    }
    return events;
  }

  function reset() {
    state.stage = STAGES.INTRO;
    state.hasKey = false;
    state.drawerOpen = false;
    state.hasWick = false;
    state.lanternLit = false;
    state.ending = false;
    state.catPurrs = 0;
    state.examineCount = 0;
    inventory.clearSelection();
    say(MARA_LINES[0], 'Mara');
  }

  return { state, inventory, hotspotAt, clickHotspot, reset };
}

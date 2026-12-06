// Boot and the one loop: the world is painted every animation frame, the clock only feeds the
// flame's flicker and the cat's breathing, never a rule. Clicks go to the world; sounds answer
// at once; the cursor always says what answers back.
//
// ?shot=start|play|lantern|end stages that scene instead of running the loop, paints it twice
// with a fixed clock and sets window.__shotReady for a screenshot.

import { FIELD } from './config.js';
import { createWorld, EVENT_ENDING, EVENT_LIGHT, EVENT_PICKUP, EVENT_UNLOCK } from './world.js';
import { ACTION_CLICK, ACTION_CONFIRM, ACTION_ESCAPE, ACTION_TAB, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();

/** Fit the fixed 1280x720 scene into the window without stretching it. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

// Screen readers (and anyone watching the page's text) hear the dialogue as it changes.
function announce(message) {
  status.textContent = message;
}

function playSound(events) {
  if (events & EVENT_ENDING) audio.ending();
  else if (events & EVENT_LIGHT) audio.light();
  else if (events & EVENT_UNLOCK) audio.unlock();
  else if (events & EVENT_PICKUP) audio.pickup();
  else audio.click();
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world.inventory, { mouse: null, hover: null, focusIndex: -1 }, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  announce(world.state.dialogue);
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);

  function useHotspot(hot) {
    const selected = world.inventory.selectedId();
    const events = world.clickHotspot(hot, selected);
    world.inventory.clearSelection();
    playSound(events);
    announce(world.state.dialogue);
  }

  function handleClick(taken, point) {
    if (world.state.ending) {
      world.reset();
      announce(world.state.dialogue);
      return;
    }
    const slot = taken.slotAt(point);
    if (slot) {
      world.inventory.select(slot.id);
      announce(`${slot.name}: ${slot.blurb}`);
      return;
    }
    const hot = world.hotspotAt(point.x, point.y);
    if (hot) useHotspot(hot);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const taken = input.takeActions();
    if (taken.actions & ACTION_TAB) input.cycleFocus();
    if (taken.actions & ACTION_ESCAPE) world.inventory.clearSelection();
    if (taken.actions & ACTION_CONFIRM) {
      const hot = input.focusedHotspot();
      if (hot) useHotspot(hot);
    }
    if (taken.actions & ACTION_CLICK && taken.point) handleClick(taken, taken.point);
    renderer.draw(world.state, world.inventory, input.view(), now / 1000);
  }

  announce('The Lantern Keeper\'s Last Light. Click the brass key, the drawer, the lantern, or Mara to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

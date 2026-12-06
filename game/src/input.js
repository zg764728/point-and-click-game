// Mouse and keyboard: where the pointer is in logical coordinates, which hotspot it hovers,
// which inventory slot was clicked, and the keys (Tab cycles hotspots, Enter uses the focused
// one, Esc clears the selection, 1-4 pick an inventory item).

import { DIALOGUE, FIELD, HOTSPOTS, INVENTORY, SLOT } from './config.js';

export const ACTION_CLICK = 1;
export const ACTION_TAB = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_ESCAPE = 8;

export function createInput(canvas, world) {
  let mouse = { x: -1, y: -1 };
  let hover = null;
  let focusIndex = -1;
  let pending = 0;
  let clickPoint = null;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function updateHover(point) {
    mouse = point;
    hover = world.hotspotAt(point.x, point.y);
    canvas.style.cursor = hover ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    updateHover(toLogical(event));
  });

  canvas.addEventListener('mouseleave', () => {
    mouse = { x: -1, y: -1 };
    hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    clickPoint = toLogical(event);
    pending |= ACTION_CLICK;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      pending |= ACTION_TAB;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pending |= ACTION_CONFIRM;
    } else if (event.key === 'Escape') {
      pending |= ACTION_ESCAPE;
    } else if (event.key >= '1' && event.key <= '4') {
      const items = world.inventory.list();
      const item = items[Number.parseInt(event.key, 10) - 1];
      if (item) world.inventory.select(item.id);
    }
  });

  /** The inventory slot under a logical point, or null. */
  function slotAt(point) {
    const items = world.inventory.list();
    let sx = INVENTORY.x + 130;
    for (const item of items) {
      if (point.x >= sx && point.x <= sx + SLOT.size && point.y >= INVENTORY.y + 5 && point.y <= INVENTORY.y + 5 + SLOT.size) return item;
      sx += SLOT.advance;
    }
    return null;
  }

  return {
    view() {
      return { mouse, hover, focusIndex };
    },
    takeActions() {
      const actions = pending;
      pending = 0;
      const point = clickPoint;
      clickPoint = null;
      return { actions, point, slotAt, focusIndex: () => focusIndex, setFocus: (index) => { focusIndex = index; } };
    },
    cycleFocus() {
      focusIndex = (focusIndex + 1) % HOTSPOTS.length;
      const hot = HOTSPOTS[focusIndex];
      mouse = { x: hot.x + hot.width / 2, y: hot.y + hot.height / 2 };
      hover = hot;
      canvas.style.cursor = 'pointer';
    },
    focusedHotspot() {
      return focusIndex >= 0 ? HOTSPOTS[focusIndex] : null;
    },
    isDialoguePoint(point) {
      return point.y >= DIALOGUE.y && point.y <= DIALOGUE.y + DIALOGUE.height;
    },
  };
}

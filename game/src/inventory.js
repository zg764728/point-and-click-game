// The inventory strip: what the keeper carries, what is selected, and how the strip is drawn
// as data for the renderer. The strip always shows at least two objects: the lantern and the
// letter you start with.

export const ITEMS = {
  lantern: { id: 'lantern', name: 'Lantern', blurb: 'Your own storm lantern, unlit.' },
  letter: { id: 'letter', name: 'Letter', blurb: 'A letter from the harbourmaster: "Light the lamp."' },
  key: { id: 'key', name: 'Brass key', blurb: 'Worn smooth by a hundred years of keepers.' },
  wick: { id: 'wick', name: 'Spare wick', blurb: 'A fresh wick, folded in oilcloth.' },
};

export function createInventory() {
  const order = ['lantern', 'letter'];
  let selected = null;
  return {
    list() {
      return order.map((id) => ITEMS[id]);
    },
    has(id) {
      return order.includes(id);
    },
    add(id) {
      if (!order.includes(id)) order.push(id);
    },
    selectedId() {
      return selected;
    },
    select(id) {
      selected = selected === id ? null : id;
    },
    clearSelection() {
      selected = null;
    },
  };
}

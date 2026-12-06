// Every line anyone says, and what Mara remembers. Dialogue is chosen by story stage, so a
// line you heard at the start is never repeated once the story has moved past it: Mara
// remembers the key, the drawer and the wick, and says so.

export const STAGES = {
  INTRO: 0,
  KEY_TAKEN: 1,
  DRAWER_OPEN: 2,
  WICK_TAKEN: 3,
  LANTERN_LIT: 4,
  ENDING: 5,
};

/** What Mara says when you click her, one line per stage. */
export const MARA_LINES = [
  'Mara: "The storm is coming, and the great lamp is dark. My old knees will not climb the tower tonight — but yours might."',
  'Mara: "You found my brass key? The desk drawer sticks — it always sticks. Something of mine is shut inside it."',
  'Mara: "The spare wick! Good. The wall lantern needs a fresh wick before it will burn true."',
  'Mara: "Fit the wick into the wall lantern and light it. A steady flame is what the ships need."',
  'Mara: "That flame burns steady as a heartbeat. Give the lantern here, and I will carry it up myself."',
  'Mara: "The lamp is lit. Dawn will find every ship safe. You did a keeper\'s work tonight."',
];

/** What the narrator says when you look at or use each hotspot, by stage where it matters. */
export const EXAMINE = {
  window: [
    'Rain hammers the glass. Out past the rocks, the lighthouse stands dark against the storm.',
    'The lighthouse beam is still dark. Somewhere out there, ships are feeling for the rocks.',
  ],
  portrait: [
    'The first keeper, painted a hundred years ago. He holds a lantern, and his eyes follow you around the room.',
    'The first keeper smiles a little, as if he knows how this night ends.',
  ],
  bookshelf: [
    'Logbooks, tide tables, a book of knots. One spine reads: "A Wick, Properly Trimmed, by E. Halloway".',
    'The logbooks agree: a keeper\'s night is measured in wicks, not hours.',
  ],
  cat: [
    'Barnacle the cat sleeps on the warm desk, dreaming of gulls. She opens one eye, unimpressed.',
    'Barnacle purrs. Even cats respect a lit lantern.',
  ],
  lantern: [
    'The wall lantern hangs dark, its wick burned down to a stub. It needs a fresh wick.',
    'The wall lantern burns with a warm, steady flame.',
  ],
  key: [
    'A brass key on a nail by the door, worn smooth by a hundred years of keepers\' hands.',
  ],
  drawer: [
    'The desk drawer is locked. The keyhole is shaped like a little gull.',
    'The drawer stands open. Inside, folded in oilcloth, lies a spare wick.',
  ],
  mara: MARA_LINES,
};

/** Pick the line for a hotspot at the current stage: the last line at or before the stage. */
export function lineFor(table, stage) {
  const lines = table;
  const index = Math.min(stage, lines.length - 1);
  return lines[index];
}

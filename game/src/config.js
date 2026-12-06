// Every tuning number and colour in one place. The scene is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The dialogue panel and the inventory strip at the bottom of the screen. */
export const DIALOGUE = { x: 24, y: 588, width: 1232, height: 58 };
export const INVENTORY = { x: 24, y: 654, width: 1232, height: 54 };
export const SLOT = { size: 44, gap: 12, advance: 168 };

/** The scene's hotspots, in logical coordinates, listed in click priority order. */
export const HOTSPOTS = [
  { id: 'key', label: 'Brass key', x: 726, y: 196, width: 62, height: 84 },
  { id: 'lantern', label: 'Wall lantern', x: 848, y: 96, width: 96, height: 150 },
  { id: 'drawer', label: 'Locked drawer', x: 540, y: 468, width: 200, height: 86 },
  { id: 'cat', label: 'Barnacle the cat', x: 296, y: 398, width: 168, height: 52 },
  { id: 'mara', label: 'Mara, the keeper', x: 1024, y: 296, width: 140, height: 284 },
  { id: 'portrait', label: 'Old portrait', x: 520, y: 70, width: 140, height: 190 },
  { id: 'window', label: 'Storm window', x: 60, y: 60, width: 360, height: 320 },
  { id: 'bookshelf', label: 'Bookshelf', x: 960, y: 60, width: 280, height: 270 },
];

/** Fixed seed: the star field and every flicker phase come from this, never from Math.random. */
export const SEED = 20261206;

export const PALETTE = {
  wall: '#3a2c20',
  wallDark: '#2a1f16',
  floor: '#241a12',
  wood: '#5a3d24',
  woodDark: '#3f2a18',
  woodLight: '#7a5535',
  brass: '#d9a441',
  brassDark: '#9a6f22',
  paper: '#e8dcc0',
  ink: '#2c2118',
  text: '#f2e8d5',
  muted: '#c9b896',
  panel: '#1f1710',
  panelEdge: '#6b543a',
  dialogue: '#241b12',
  skyDusk: '#2c3a5e',
  skyStorm: '#1a2338',
  sea: '#1d2f45',
  seaDark: '#14222f',
  lampGlow: '#ffc86b',
  flame: '#ffb347',
  maraShawl: '#7a2e2e',
  maraDress: '#4a3a52',
  maraSkin: '#e8c39a',
  maraHair: '#d8d2c4',
  cat: '#8a6f4d',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

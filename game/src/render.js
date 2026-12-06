// The painter: the whole study is drawn here, shape by shape, from the palette in config.js —
// no images, no fonts to fetch, nothing the game does not draw itself. The scene is the wall,
// the storm window with its lighthouse, the portrait, the bookshelf, the desk with its drawer,
// Barnacle the cat, and Mara the keeper; below it the dialogue panel and the inventory strip.

import { DIALOGUE, FIELD, HOTSPOTS, INVENTORY, PALETTE, SLOT, FONT, UI_FONT } from './config.js';
import { createRandom } from './random.js';
import { SEED } from './config.js';

const STARS = (() => {
  const random = createRandom(SEED);
  const stars = [];
  for (let index = 0; index < 26; index += 1) {
    stars.push({ x: 80 + random() * 320, y: 76 + random() * 120, r: 0.6 + random() * 1.3 });
  }
  return stars;
})();

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** A little brass key, drawn at (x, y) with the given scale. */
function drawKey(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, 4);
  ctx.lineTo(26, 22);
  ctx.stroke();
  ctx.fillRect(20, 16, 4, 8);
  ctx.fillRect(25, 21, 4, 8);
  ctx.restore();
}

/** A lantern, drawn at (x, y) with the given scale; lit ones glow and flicker with time `t`. */
function drawLantern(ctx, x, y, scale, lit, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 3.1);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46 * flicker);
    glow.addColorStop(0, 'rgba(255, 200, 107, 0.85)');
    glow.addColorStop(1, 'rgba(255, 200, 107, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 46 * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-14, -22, 28, 6);
  ctx.fillStyle = lit ? '#ffe6a8' : '#3a3230';
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.lineTo(12, -16);
  ctx.lineTo(10, 18);
  ctx.lineTo(-10, 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#14100c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.lineTo(12, -16);
  ctx.lineTo(10, 18);
  ctx.lineTo(-10, 18);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.quadraticCurveTo(0, -34, 14, -22);
  ctx.stroke();
  if (lit) {
    const wobble = Math.sin(t * 9) * 1.5;
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.ellipse(wobble, 2, 4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(wobble, 4, 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-13, 18, 26, 5);
  ctx.restore();
}

function drawLetter(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(-12, -16, 24, 32);
  ctx.strokeStyle = '#b09a72';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-12, -16, 24, 32);
  ctx.strokeStyle = '#5a4a35';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(8, -8);
  ctx.moveTo(-8, -2);
  ctx.lineTo(8, -2);
  ctx.moveTo(-8, 4);
  ctx.lineTo(4, 4);
  ctx.stroke();
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.arc(4, 11, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWick(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 10);
  ctx.quadraticCurveTo(0, -14, 12, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, lit) {
  if (id === 'key') drawKey(ctx, x, y, 1);
  else if (id === 'lantern') drawLantern(ctx, x, y, 0.62, lit, 0);
  else if (id === 'letter') drawLetter(ctx, x, y, 1);
  else if (id === 'wick') drawWick(ctx, x, y, 1);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function paintWindow(state, t) {
    const { x, y, width, height } = { x: 60, y: 60, width: 360, height: 320 };
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, y, 0, y + height);
    sky.addColorStop(0, state.ending ? '#7a6a9a' : PALETTE.skyStorm);
    sky.addColorStop(0.55, state.ending ? '#c98d5f' : PALETTE.skyDusk);
    sky.addColorStop(1, '#3a2f4a');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, width, height);
    if (!state.ending) {
      ctx.fillStyle = 'rgba(240, 240, 220, 0.8)';
      for (const star of STARS) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // The sea, the rocks and the lighthouse across the water.
    ctx.fillStyle = state.ending ? '#5a6a8a' : PALETTE.sea;
    ctx.fillRect(x, y + 220, width, 100);
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.35)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      ctx.beginPath();
      for (let wx = x; wx <= x + width; wx += 24) {
        const wy = y + 238 + row * 26 + Math.sin(wx * 0.05 + row * 2 + t * 0.8) * 3;
        if (wx === x) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#141a24';
    ctx.beginPath();
    ctx.moveTo(x + 250, y + 320);
    ctx.lineTo(x + 300, y + 210);
    ctx.lineTo(x + 318, y + 210);
    ctx.lineTo(x + 330, y + 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c2432';
    ctx.fillRect(x + 296, y + 186, 26, 26);
    if (state.ending) {
      // The great lamp wakes: a beam sweeps the storm.
      const beamAngle = -0.5 + 0.25 * Math.sin(t * 0.6);
      ctx.save();
      ctx.translate(x + 309, y + 199);
      ctx.rotate(beamAngle);
      const beam = ctx.createLinearGradient(0, 0, -260, 0);
      beam.addColorStop(0, 'rgba(255, 230, 160, 0.85)');
      beam.addColorStop(1, 'rgba(255, 230, 160, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-260, -52);
      ctx.lineTo(-260, 36);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(x + 309, y + 199, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#2a3242';
      ctx.beginPath();
      ctx.arc(x + 309, y + 199, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#0e1420';
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 320);
    ctx.lineTo(x + 90, y + 290);
    ctx.lineTo(x + 140, y + 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Window frame and crossbars.
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 10;
    ctx.strokeRect(x, y, width, height);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + width / 2, y);
    ctx.lineTo(x + width / 2, y + height);
    ctx.moveTo(x, y + height / 2);
    ctx.lineTo(x + width, y + height / 2);
    ctx.stroke();
  }

  function paintPortrait() {
    const x = 520;
    const y = 70;
    const width = 140;
    const height = 190;
    ctx.fillStyle = '#8a6f3a';
    ctx.fillRect(x - 8, y - 8, width + 16, height + 16);
    ctx.fillStyle = '#20242e';
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#3a2c22';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + 118, 46, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b48a';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + 62, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + 40, 26, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(x + width / 2 - 10, y + 60, 3, 0, Math.PI * 2);
    ctx.arc(x + width / 2 + 10, y + 60, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width / 2 - 8, y + 78);
    ctx.quadraticCurveTo(x + width / 2, y + 84, x + width / 2 + 8, y + 78);
    ctx.stroke();
    ctx.fillStyle = '#3a2c22';
    ctx.beginPath();
    ctx.moveTo(x + width / 2 - 34, y + 150);
    ctx.lineTo(x + width / 2 - 6, y + 116);
    ctx.lineTo(x + width / 2 + 6, y + 116);
    ctx.lineTo(x + width / 2 + 34, y + 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.arc(x + width / 2 + 22, y + 158, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6f3a';
    ctx.font = `italic 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The First Keeper', x + width / 2, y + height + 26);
    ctx.textAlign = 'left';
  }

  function paintBookshelf() {
    const x = 960;
    const y = 60;
    const width = 280;
    const height = 270;
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x, y, width, height);
    const colours = ['#7a2e2e', '#2e4a6b', '#4a6b2e', '#6b4a2e', '#5a3a6b', '#8a6f3a'];
    const random = createRandom(SEED + 7);
    for (let shelf = 0; shelf < 3; shelf += 1) {
      const sy = y + 14 + shelf * 88;
      for (let book = 0; book < 9; book += 1) {
        const bw = 20 + random() * 10;
        const bx = x + 12 + book * 29;
        ctx.fillStyle = colours[Math.floor(random() * colours.length)];
        ctx.fillRect(bx, sy, bw, 62);
        ctx.fillStyle = 'rgba(232, 220, 192, 0.85)';
        ctx.fillRect(bx + 3, sy + 8, bw - 6, 3);
      }
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(x + 6, sy + 62, width - 12, 8);
    }
    ctx.fillStyle = '#6b4a2e';
    ctx.beginPath();
    ctx.arc(x + 220, y + 250, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6f3a';
    ctx.beginPath();
    ctx.arc(x + 220, y + 250, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  function paintDesk(state) {
    // Desk top and front.
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(40, 430, 1200, 22);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(40, 452, 1200, 128);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(40, 452, 1200, 8);
    // The drawer in the desk front.
    const dx = 540;
    const dy = 468;
    ctx.fillStyle = state.drawerOpen ? '#241812' : PALETTE.woodDark;
    ctx.fillRect(dx, dy, 200, 86);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(dx + 6, dy + 6, 188, 74);
    if (state.drawerOpen) {
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(dx + 30, dy + 28, 140, 30);
      if (!state.hasWick) {
        // The spare wick is still inside, folded in its oilcloth.
        drawWick(ctx, dx + 100, dy + 43, 1.4);
        ctx.fillStyle = PALETTE.text;
        ctx.font = `13px ${UI_FONT}`;
        ctx.fillText('a spare wick, folded in oilcloth', dx + 8, dy + 72);
      }
    } else {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(dx + 100, dy + 40, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.woodDark;
      ctx.beginPath();
      ctx.arc(dx + 100, dy + 40, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(dx + 97, dy + 44, 6, 12);
    }
    // Inkwell and papers on the desk top.
    ctx.fillStyle = '#1c1a20';
    ctx.beginPath();
    ctx.ellipse(880, 424, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.save();
    ctx.translate(470, 424);
    ctx.rotate(-0.06);
    ctx.fillRect(-52, -12, 104, 26);
    ctx.strokeStyle = '#5a4a35';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-44, -4);
    ctx.lineTo(44, -4);
    ctx.moveTo(-44, 4);
    ctx.lineTo(20, 4);
    ctx.stroke();
    ctx.restore();
  }

  function paintCat(state, t) {
    const x = 296;
    const y = 398;
    ctx.save();
    ctx.translate(x, y);
    // Sleeping cat, curled on the desk: body, head, ears, tail, slow breathing.
    const breathe = 1 + 0.03 * Math.sin(t * 1.2);
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(84, 30, 74 * breathe, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(152, 18, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(136, 4);
    ctx.lineTo(140, -12);
    ctx.lineTo(150, 2);
    ctx.closePath();
    ctx.moveTo(158, 2);
    ctx.lineTo(168, -12);
    ctx.lineTo(170, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a4630';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(146, 20);
    ctx.quadraticCurveTo(152, 23, 158, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, 44);
    ctx.quadraticCurveTo(-14, 44, -6, 18);
    ctx.stroke();
    ctx.fillStyle = '#d9c39a';
    ctx.beginPath();
    ctx.ellipse(60, 44, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (state.catPurrs > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `italic 15px ${FONT}`;
      ctx.fillText('purr…', x + 150, y - 8);
    }
  }

  function paintMara(state, t) {
    const x = 1024;
    const y = 296;
    ctx.save();
    ctx.translate(x, y);
    const sway = Math.sin(t * 0.9) * 1.5;
    // Shawl, dress, head with grey bun, cane — a silhouette you can read at a glance.
    ctx.fillStyle = PALETTE.maraDress;
    ctx.beginPath();
    ctx.moveTo(30, 60);
    ctx.quadraticCurveTo(70, 60, 110, 60);
    ctx.lineTo(122, 284);
    ctx.lineTo(18, 284);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.maraShawl;
    ctx.beginPath();
    ctx.moveTo(22, 66);
    ctx.quadraticCurveTo(70, 30, 118, 66);
    ctx.lineTo(104, 150);
    ctx.quadraticCurveTo(70, 132, 36, 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(70, 34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraHair;
    ctx.beginPath();
    ctx.arc(70, 22, 24, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(70, 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(61, 32, 2.5, 0, Math.PI * 2);
    ctx.arc(79, 32, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(63, 46);
    ctx.quadraticCurveTo(70, 50 + sway * 0.2, 77, 46);
    ctx.stroke();
    // Cane in her right hand.
    ctx.strokeStyle = '#6b4a2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(122, 120);
    ctx.lineTo(126 + sway, 284);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(122, 118, 7, 0, Math.PI * 2);
    ctx.fill();
    // Her left hand, open when she waits for the lantern.
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(24, 150 + sway, 8, 0, Math.PI * 2);
    ctx.fill();
    if (state.ending) {
      // She holds the lit lantern high.
      drawLantern(ctx, 24, 118, 0.85, true, t);
    }
    ctx.restore();
  }

  function paintHotspots(state, hover, focusIndex, t) {
    for (let index = 0; index < HOTSPOTS.length; index += 1) {
      const hot = HOTSPOTS[index];
      if (hot.id === 'key' && state.hasKey) continue;
      if (hot.id === 'drawer' && state.drawerOpen && state.hasWick) continue;
      const cx = hot.x + hot.width / 2;
      const cy = hot.y + hot.height / 2;
      const pulse = 0.55 + 0.35 * Math.sin(t * 2.4 + index);
      const isHot = (hover && hover.id === hot.id) || focusIndex === index;
      ctx.save();
      ctx.globalAlpha = isHot ? 1 : pulse;
      ctx.fillStyle = isHot ? '#ffd97a' : '#ffe9a8';
      ctx.strokeStyle = isHot ? '#ffd97a' : 'rgba(255, 233, 168, 0.8)';
      ctx.lineWidth = 2;
      // A small four-point star marks every usable spot.
      ctx.beginPath();
      ctx.moveTo(cx, cy - 11);
      ctx.quadraticCurveTo(cx + 2.5, cy - 2.5, cx + 11, cy);
      ctx.quadraticCurveTo(cx + 2.5, cy + 2.5, cx, cy + 11);
      ctx.quadraticCurveTo(cx - 2.5, cy + 2.5, cx - 11, cy);
      ctx.quadraticCurveTo(cx - 2.5, cy - 2.5, cx, cy - 11);
      ctx.fill();
      if (isHot) {
        ctx.strokeStyle = 'rgba(255, 217, 122, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        roundRect(ctx, hot.x - 4, hot.y - 4, hot.width + 8, hot.height + 8, 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
      if (isHot) {
        ctx.font = `bold 14px ${UI_FONT}`;
        const label = hot.id === 'drawer' && state.drawerOpen ? 'Open drawer' : hot.label;
        const width = ctx.measureText(label).width + 18;
        const lx = Math.min(Math.max(cx - width / 2, 8), FIELD.width - width - 8);
        const ly = Math.max(hot.y - 34, 8);
        ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
        roundRect(ctx, lx, ly, width, 26, 6);
        ctx.fill();
        ctx.strokeStyle = PALETTE.brass;
        ctx.lineWidth = 1.5;
        roundRect(ctx, lx, ly, width, 26, 6);
        ctx.stroke();
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(label, lx + 9, ly + 18);
      }
    }
  }

  function paintDialogue(state) {
    ctx.fillStyle = PALETTE.dialogue;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `bold 14px ${UI_FONT}`;
    ctx.fillText(state.speaker, DIALOGUE.x + 18, DIALOGUE.y + 24);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `17px ${FONT}`;
    const lines = wrapText(ctx, state.dialogue, DIALOGUE.width - 150);
    ctx.fillText(lines[0] || '', DIALOGUE.x + 96, DIALOGUE.y + 25);
    if (lines[1]) ctx.fillText(lines[1], DIALOGUE.x + 96, DIALOGUE.y + 46);
  }

  function paintInventory(state, inventory) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 13px ${UI_FONT}`;
    ctx.fillText('INVENTORY', INVENTORY.x + 16, INVENTORY.y + 33);
    const items = inventory.list();
    let sx = INVENTORY.x + 130;
    for (const item of items) {
      const selected = inventory.selectedId() === item.id;
      ctx.fillStyle = selected ? '#3a2c1c' : '#2a2118';
      roundRect(ctx, sx, INVENTORY.y + 5, SLOT.size, SLOT.size, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.brass : '#5a4630';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      roundRect(ctx, sx, INVENTORY.y + 5, SLOT.size, SLOT.size, 8);
      ctx.stroke();
      drawItemIcon(ctx, item.id, sx + SLOT.size / 2, INVENTORY.y + 5 + SLOT.size / 2, state.lanternLit && item.id === 'lantern');
      ctx.fillStyle = PALETTE.text;
      ctx.font = `13px ${UI_FONT}`;
      ctx.fillText(item.name, sx + SLOT.size + 8, INVENTORY.y + 32);
      sx += SLOT.advance;
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${UI_FONT}`;
    ctx.fillText('Click an item to use it · Tab cycles hotspots · Esc clears selection', INVENTORY.x + INVENTORY.width - 430, INVENTORY.y + 33);
  }

  function paintEnding(state) {
    ctx.fillStyle = 'rgba(16, 10, 6, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 580);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
    roundRect(ctx, 340, 180, 600, 190, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    roundRect(ctx, 340, 180, 600, 190, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = `bold 34px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The lamp is lit.', 640, 248);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT}`;
    ctx.fillText('Dawn will find every ship safe.', 640, 288);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.fillText('The Lantern Keeper\'s Last Light — click anywhere to play again', 640, 330);
    ctx.textAlign = 'left';
  }

  /** Paint one frame. `t` is seconds; shot mode passes a fixed 0 so the frame is repeatable. */
  function draw(state, inventory, view, t) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    const wall = ctx.createLinearGradient(0, 0, 0, 580);
    wall.addColorStop(0, PALETTE.wall);
    wall.addColorStop(1, PALETTE.wallDark);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, 580);
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 580, FIELD.width, 8);
    // The brass key on its nail by the door.
    if (!state.hasKey) {
      ctx.fillStyle = PALETTE.brassDark;
      ctx.beginPath();
      ctx.arc(757, 196, 4, 0, Math.PI * 2);
      ctx.fill();
      drawKey(ctx, 742, 214, 1);
    }
    // The wall lantern, hanging from its chain.
    ctx.strokeStyle = '#14100c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(896, 0);
    ctx.lineTo(896, 74);
    ctx.stroke();
    drawLantern(ctx, 896, 96, 1, state.lanternLit, t);
    paintWindow(state, t);
    paintPortrait();
    paintBookshelf();
    paintDesk(state);
    paintCat(state, t);
    paintMara(state, t);
    paintHotspots(state, view.hover, view.focusIndex, t);
    paintDialogue(state);
    paintInventory(state, inventory);
    if (state.ending) paintEnding(state);
    // The cursor's own label, drawn over everything.
    if (view.mouse && view.hover && !state.ending) {
      ctx.font = `bold 13px ${UI_FONT}`;
      const label = view.hover.label;
      const width = ctx.measureText(label).width + 16;
      const lx = Math.min(Math.max(view.mouse.x + 14, 8), FIELD.width - width - 8);
      const ly = Math.min(view.mouse.y + 16, FIELD.height - 28);
      ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
      roundRect(ctx, lx, ly, width, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, lx + 8, ly + 17);
    }
  }

  return { draw };
}

// Turkey Run renderer: every pixel of the game is drawn here from the world
// state — sunset farm, cornfield and woods, the turkey, the chasing farmer,
// the obstacles, the HUD and the title / pause / end screens.
import { VIEW, TURKEY, RUN, ZONES } from './config.js';
import { distanceM, zoneFor, turkeyBox } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, zone, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, zone.skyTop);
  g.addColorStop(0.55, zone.skyMid);
  g.addColorStop(1, zone.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // low autumn sun
  const sunX = 1050, sunY = 150;
  const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  sg.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
  sg.addColorStop(0.4, 'rgba(255, 200, 90, 0.55)');
  sg.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
  ctx.fill();
  // drifting clouds
  ctx.fillStyle = 'rgba(255, 220, 200, 0.5)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % 1500) - 110;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 50, cy + 8, 50, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // distant birds
  ctx.strokeStyle = 'rgba(60, 30, 40, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const bx = ((i * 420 + time * 30) % 1400) - 60;
    const by = 120 + i * 36;
    const flap = Math.sin(time * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by + flap);
    ctx.quadraticCurveTo(bx, by - 6, bx, by);
    ctx.quadraticCurveTo(bx, by - 6, bx + 12, by + flap);
    ctx.stroke();
  }
}

function drawBackdrop(ctx, zone, time, distancePx) {
  const groundY = VIEW.groundY;
  // rolling hills
  ctx.fillStyle = 'rgba(90, 50, 70, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, groundY - 90 - Math.sin((x + distancePx * 0.15) * 0.004) * 34);
  }
  ctx.lineTo(VIEW.width, groundY);
  ctx.closePath();
  ctx.fill();
  const off = distancePx * 0.4;
  if (zone.name === 'THE FARMYARD') {
    // red barn
    const bx = 900 - (off % 1600);
    ctx.fillStyle = '#a83226';
    ctx.fillRect(bx, groundY - 150, 190, 150);
    ctx.fillStyle = '#7c241a';
    ctx.beginPath();
    ctx.moveTo(bx - 12, groundY - 150);
    ctx.lineTo(bx + 95, groundY - 215);
    ctx.lineTo(bx + 202, groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4e3c0';
    ctx.fillRect(bx + 70, groundY - 95, 50, 95);
    ctx.strokeStyle = '#7c241a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 70, groundY - 95); ctx.lineTo(bx + 120, groundY);
    ctx.moveTo(bx + 120, groundY - 95); ctx.lineTo(bx + 70, groundY);
    ctx.stroke();
    // windmill silhouette
    const wx = 220 - (off % 1600);
    ctx.strokeStyle = '#5e2f2f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx - 30, groundY); ctx.lineTo(wx, groundY - 130); ctx.lineTo(wx + 30, groundY);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const a = time * 0.7 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(wx, groundY - 130);
      ctx.lineTo(wx + Math.cos(a) * 46, groundY - 130 + Math.sin(a) * 46);
      ctx.stroke();
    }
  } else if (zone.name === 'THE CORNFIELD') {
    // tall corn rows
    for (let i = 0; i < 26; i += 1) {
      const cx = ((i * 97 - off) % 1400 + 1400) % 1400 - 60;
      const ch = 150 + ((i * 37) % 60);
      ctx.strokeStyle = '#8a6d1d';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, groundY);
      ctx.lineTo(cx + 6, groundY - ch);
      ctx.stroke();
      ctx.fillStyle = '#d9a521';
      ctx.beginPath();
      ctx.ellipse(cx + 14, groundY - ch + 34, 10, 26, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98f1b';
      ctx.beginPath();
      ctx.ellipse(cx - 12, groundY - ch + 52, 9, 22, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // pine woods
    for (let i = 0; i < 14; i += 1) {
      const tx = ((i * 173 - off) % 1500 + 1500) % 1500 - 100;
      const th = 170 + ((i * 53) % 70);
      ctx.fillStyle = '#1e4d2a';
      ctx.beginPath();
      ctx.moveTo(tx, groundY - th);
      ctx.lineTo(tx - 42, groundY - th + 90);
      ctx.lineTo(tx + 42, groundY - th + 90);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx, groundY - th - 50);
      ctx.lineTo(tx - 30, groundY - th + 20);
      ctx.lineTo(tx + 30, groundY - th + 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3d2a18';
      ctx.fillRect(tx - 6, groundY - 46, 12, 46);
    }
  }
  // fence posts scrolling past along the back of the path
  ctx.fillStyle = '#6b4423';
  for (let x = -((off * 1.2) % 130); x < VIEW.width + 40; x += 130) {
    ctx.fillRect(x, groundY - 34, 8, 34);
  }
  ctx.fillRect(0, groundY - 30, VIEW.width, 5);
}

function drawGround(ctx, zone, distancePx, time) {
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = zone.grass;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 14);
  // scrolling dirt dashes and tufts
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 22; i += 1) {
    const x = ((i * 211 - distancePx) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.groundY + 40 + ((i * 47) % 90), 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = zone.grass;
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i += 1) {
    const x = ((i * 173 - distancePx) % 1400 + 1400) % 1400 - 40;
    const y = VIEW.groundY + 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y - 12);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 9, y - 11);
    ctx.stroke();
  }
  // falling autumn leaves
  // (drawn by caller from state.leaves)
}

function drawLeaves(ctx, state) {
  for (const leaf of state.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(state.time * 3 + leaf.sway) * 0.7);
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTurkey(ctx, x, yTop, opts) {
  const { sliding, animT, onGround, flash } = opts;
  const runPhase = animT * 10;
  const legSwing = onGround ? Math.sin(runPhase) * 14 : 8;
  const bob = onGround ? Math.abs(Math.sin(runPhase)) * -4 : 0;
  ctx.save();
  ctx.translate(x, yTop + bob);
  if (flash) ctx.globalAlpha = 0.45 + 0.4 * Math.sin(animT * 30);
  if (sliding) {
    // low stretched slide
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(34, 26, 42, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06835';
    ctx.beginPath();
    ctx.arc(72, 18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath();
    ctx.moveTo(86, 14); ctx.lineTo(100, 19); ctx.lineTo(86, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e2543e';
    ctx.beginPath();
    ctx.ellipse(74, 30, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(75, 13, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  // tail fan
  const fan = ['#b5541e', '#d98e32', '#8a5a2b', '#d98e32', '#b5541e'];
  for (let i = 0; i < 5; i += 1) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(16, 34);
    ctx.rotate(a);
    ctx.fillStyle = fan[i];
    ctx.beginPath();
    ctx.ellipse(-16, 0, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.7)';
    ctx.beginPath();
    ctx.ellipse(-34, 0, 7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // legs
  ctx.strokeStyle = '#ffcf3f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, 56); ctx.lineTo(34 + legSwing, 72);
  ctx.moveTo(44, 56); ctx.lineTo(44 - legSwing, 72);
  ctx.stroke();
  // body
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(38, 36, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06835';
  ctx.beginPath();
  ctx.ellipse(38, 30, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  const wingFlap = onGround ? Math.sin(runPhase) * 4 : -12;
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(34, 36 + wingFlap * 0.3, 18, 11, -0.4 + wingFlap * 0.01, 0, Math.PI * 2);
  ctx.fill();
  // neck + head
  ctx.strokeStyle = '#a06835';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(58, 26); ctx.quadraticCurveTo(66, 8, 66, 2);
  ctx.stroke();
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath();
  ctx.arc(66, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  // beak + wattle + eye
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.moveTo(77, -4); ctx.lineTo(91, 1); ctx.lineTo(77, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2543e';
  ctx.beginPath();
  ctx.ellipse(70, 10, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(69, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, animT, close) {
  const groundY = VIEW.groundY;
  const swing = Math.sin(animT * 11) * 12;
  ctx.save();
  ctx.translate(x, groundY);
  // legs
  ctx.strokeStyle = '#3b4a6b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34); ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -34); ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // body: plaid shirt + overalls
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.ellipse(0, -58, 20, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b4a6b';
  ctx.fillRect(-14, -62, 28, 34);
  ctx.fillStyle = '#f4e3c0';
  ctx.fillRect(-14, -62, 28, 8);
  // arm reaching forward with pitchfork
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -72); ctx.lineTo(34 + swing * 0.4, -52);
  ctx.stroke();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(30, -96); ctx.lineTo(52, -30);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(52 + i * 7, -30);
    ctx.lineTo(56 + i * 8, -52);
    ctx.stroke();
  }
  // head + hat + beard
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -92, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f4f4';
  ctx.beginPath();
  ctx.ellipse(0, -82, 12, 7, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#5d3d20';
  ctx.beginPath();
  ctx.ellipse(0, -102, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -122, 18, 16);
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(6, -94, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (close) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COME BACK HERE!', 10, -140);
  }
  ctx.restore();
}

function drawObstacle(ctx, o, time) {
  const gy = VIEW.groundY;
  if (o.kind === 'fence') {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(o.x, o.y + 6, 8, o.h - 6);
    ctx.fillRect(o.x + o.w - 8, o.y + 6, 8, o.h - 6);
    ctx.fillStyle = '#9c6a35';
    ctx.fillRect(o.x - 4, o.y + 10, o.w + 8, 10);
    ctx.fillRect(o.x - 4, o.y + 32, o.w + 8, 10);
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#d9a521';
    ctx.beginPath();
    ctx.moveTo(o.x, gy);
    ctx.quadraticCurveTo(o.x + o.w / 2, o.y - 26, o.x + o.w, gy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b98a1a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      const hx = o.x + 12 + i * 14;
      ctx.beginPath();
      ctx.moveTo(hx, gy - 8);
      ctx.quadraticCurveTo(hx + 4, gy - 44, hx - 2, gy - 62);
      ctx.stroke();
    }
  } else if (o.kind === 'pumpkin') {
    ctx.fillStyle = '#e2721e';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2 + 6, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8540f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2 - 14, o.y + 6);
    ctx.quadraticCurveTo(o.x + o.w / 2 - 18, o.y + o.h / 2, o.x + o.w / 2 - 14, o.y + o.h - 4);
    ctx.moveTo(o.x + o.w / 2 + 14, o.y + 6);
    ctx.quadraticCurveTo(o.x + o.w / 2 + 18, o.y + o.h / 2, o.x + o.w / 2 + 14, o.y + o.h - 4);
    ctx.stroke();
    ctx.fillStyle = '#3d7a2e';
    ctx.fillRect(o.x + o.w / 2 - 4, o.y - 8, 8, 12);
    // jack-o face
    ctx.fillStyle = '#2b1a08';
    ctx.beginPath();
    ctx.moveTo(o.x + 16, o.y + 18); ctx.lineTo(o.x + 24, o.y + 10); ctx.lineTo(o.x + 30, o.y + 18);
    ctx.closePath();
    ctx.moveTo(o.x + 34, o.y + 18); ctx.lineTo(o.x + 42, o.y + 10); ctx.lineTo(o.x + 48, o.y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(o.x + 12, o.y + 30);
    ctx.lineTo(o.x + 22, o.y + 36); ctx.lineTo(o.x + 32, o.y + 30);
    ctx.lineTo(o.x + 42, o.y + 36); ctx.lineTo(o.x + 52, o.y + 30);
    ctx.lineTo(o.x + 50, o.y + 38); ctx.lineTo(o.x + 14, o.y + 38);
    ctx.closePath();
    ctx.fill();
  } else if (o.kind === 'oven') {
    // glowing Thanksgiving oven, hot and in the way
    ctx.fillStyle = '#2b2b33';
    roundRect(ctx, o.x, o.y, o.w, o.h, 8);
    ctx.fill();
    ctx.fillStyle = '#1a1a20';
    ctx.fillRect(o.x + 8, o.y + 8, o.w - 16, 18);
    ctx.fillStyle = '#ff7b2f';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 62, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 66, 18, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    const flick = Math.sin(time * 14 + o.x) * 4;
    ctx.fillStyle = '#ff9a3d';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2 + flick, o.y + 52, 8, 16 + flick * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#444';
    ctx.fillRect(o.x + o.w - 26, o.y - 26, 14, 28);
    ctx.fillStyle = 'rgba(255, 140, 50, 0.25)';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 60, 52, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', o.x + o.w / 2, o.y + 20);
  } else if (o.kind === 'branch') {
    ctx.strokeStyle = '#5d3d20';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x - 6, o.y + 8);
    ctx.lineTo(o.x + o.w + 6, o.y + 4);
    ctx.stroke();
    ctx.fillStyle = '#c94f4f';
    for (let i = 0; i < 7; i += 1) {
      const lx = o.x + 8 + i * 13;
      ctx.beginPath();
      ctx.ellipse(lx, o.y - 2 + (i % 2) * 8, 9, 6, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SLIDE!', o.x + o.w / 2, o.y + 30);
  }
}

function drawPickup(ctx, p, time) {
  const bobY = Math.sin(p.bob) * 4;
  if (p.kind === 'feather') {
    ctx.save();
    ctx.translate(p.x, p.y + bobY);
    ctx.rotate(Math.sin(time * 2 + p.x) * 0.4);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -6, 4, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const golden = p.kind === 'goldCorn';
  if (golden) {
    const gg = ctx.createRadialGradient(p.x, p.y + bobY, 4, p.x, p.y + bobY, 34);
    gg.addColorStop(0, 'rgba(255, 220, 90, 0.8)');
    gg.addColorStop(1, 'rgba(255, 220, 90, 0)');
    ctx.fillStyle = gg;
    ctx.fillRect(p.x - 34, p.y + bobY - 34, 68, 68);
  }
  ctx.save();
  ctx.translate(p.x, p.y + bobY);
  ctx.rotate(0.5);
  ctx.fillStyle = golden ? '#ffd94d' : '#f2c230';
  roundRect(ctx, -8, -18, 16, 36, 8);
  ctx.fill();
  ctx.fillStyle = golden ? '#e8a91c' : '#d9a521';
  for (let r = 0; r < 4; r += 1) {
    ctx.fillRect(-6, -14 + r * 9, 12, 2);
  }
  ctx.fillStyle = '#3d7a2e';
  ctx.beginPath();
  ctx.moveTo(-9, 14); ctx.lineTo(0, 26); ctx.lineTo(9, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, k, time) {
  if (k.phase === 'telegraph') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 12);
    ctx.fillStyle = `rgba(255, 60, 40, ${0.25 + pulse * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(k.x + 13, VIEW.groundY + 4, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff3c28';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x + 13, VIEW.groundY - 84 - pulse * 8);
    ctx.fillStyle = 'rgba(255, 60, 40, 0.8)';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('KNIFE!', k.x + 13, VIEW.groundY - 108);
    return;
  }
  ctx.save();
  ctx.translate(k.x + 13, k.y + 32);
  ctx.rotate(k.phase === 'stuck' ? 0.12 : 0);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(11, -6);
  ctx.lineTo(6, 22);
  ctx.lineTo(-6, 22);
  ctx.lineTo(-11, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3d20';
  ctx.fillRect(-7, 22, 14, 14);
  ctx.restore();
  if (k.phase === 'falling') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(k.x + 13, VIEW.groundY + 4, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -5);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, state) {
  const m = Math.floor(distanceM(state));
  ctx.save();
  // top bar
  ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
  roundRect(ctx, 16, 12, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${state.score}`, 34, 42);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`${m} m  /  1000 m`, 34, 66);
  // zone + lives
  ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
  roundRect(ctx, VIEW.width - 300, 12, 284, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(zoneFor(state).name, VIEW.width - 158, 38);
  for (let i = 0; i < RUN.startLives; i += 1) {
    drawHeart(ctx, VIEW.width - 226 + i * 34, 56, 22, i < state.lives);
  }
  // farmer meter
  ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
  roundRect(ctx, 16, VIEW.height - 44, 300, 28, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb3a0';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 28, VIEW.height - 25);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, 104, VIEW.height - 36, 190, 12, 6);
  ctx.fill();
  ctx.fillStyle = state.farmer > 70 ? '#ff3c28' : '#ff9a3d';
  roundRect(ctx, 104, VIEW.height - 36, Math.max(4, 190 * state.farmer / 100), 12, 6);
  ctx.fill();
  // escape progress
  const prog = Math.min(1, m / RUN.winDistanceM);
  ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
  roundRect(ctx, VIEW.width - 316, VIEW.height - 44, 300, 28, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, VIEW.width - 304, VIEW.height - 36, 240, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#7ddb6a';
  roundRect(ctx, VIEW.width - 304, VIEW.height - 36, Math.max(4, 240 * prog), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ESCAPE', VIEW.width - 28, VIEW.height - 25);
  ctx.restore();
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 8, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const pw = 780, ph = 430;
  const px = (VIEW.width - pw) / 2, py = (VIEW.height - ph) / 2;
  ctx.fillStyle = '#2a1a2e';
  roundRect(ctx, px, py, pw, ph, 20);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  roundRect(ctx, px, py, pw, ph, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(title, VIEW.width / 2, py + 92);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, py + 150 + i * 38);
  });
  ctx.restore();
}

function drawTitle(ctx, state, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 8, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 92px sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText('TURKEY RUN', VIEW.width / 2, 190);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('Escape the Farm — Don\'t Be Thanksgiving Dinner!', VIEW.width / 2, 248);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('The farmer is right behind you. Jump the fences, hay and ovens,', VIEW.width / 2, 300);
  ctx.fillText('slide under branches, dodge the falling carving knives,', VIEW.width / 2, 330);
  ctx.fillText('grab corn and feathers — and run 1000 m to the woods!', VIEW.width / 2, 360);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ / S — slide      P — pause', VIEW.width / 2, 424);
  const blink = 0.6 + 0.4 * Math.sin(state.time * 4);
  ctx.fillStyle = `rgba(255, 217, 77, ${blink})`;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO START', VIEW.width / 2, 492);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, VIEW.width / 2, 540);
  }
  ctx.restore();
}

export function drawScene(ctx, state, screen, info) {
  const zone = zoneFor(state);
  const time = state.time;
  drawSky(ctx, zone, time);
  drawBackdrop(ctx, zone, time, state.distancePx);
  drawGround(ctx, zone, state.distancePx, time);
  drawLeaves(ctx, state);
  for (const p of state.pickups) drawPickup(ctx, p, time);
  for (const o of state.obstacles) drawObstacle(ctx, o, time);
  for (const k of state.knives) drawKnife(ctx, k, time);
  // farmer chases from behind; closer as the meter rises
  const farmerX = TURKEY.x - 235 + state.farmer * 2.05;
  drawFarmer(ctx, farmerX, state.turkey.animT, state.farmer > 62);
  // turkey (blink while invulnerable)
  const flash = state.turkey.invulnT > 0;
  drawTurkey(ctx, TURKEY.x, state.turkey.y, {
    sliding: state.turkey.sliding,
    animT: state.turkey.animT,
    onGround: state.turkey.onGround,
    flash,
  });
  // dust / hit particles
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (screen === SCREEN_TITLE) {
    drawTitle(ctx, state, info.best || 0);
    return;
  }
  drawHud(ctx, state);
  if (screen === SCREEN_PAUSED) {
    panel(ctx, 'PAUSED', ['Take a breath, turkey. The farmer waits for no bird.', 'SPACE / CLICK — keep running      R — restart'], '#ffd94d');
  } else if (screen === SCREEN_CAUGHT) {
    panel(ctx, 'CAUGHT!', [
      'The farmer got you... Thanksgiving dinner it is.',
      `Score ${state.score}   •   Distance ${Math.floor(distanceM(state))} m`,
      `Best score ${info.best || state.score}`,
      'Press R or CLICK to run again',
    ], '#ff3c28');
  } else if (screen === SCREEN_ESCAPED) {
    panel(ctx, 'ESCAPED!', [
      'You made it to the woods — no Thanksgiving dinner this year!',
      `Score ${state.score}   •   1000 m in the bag`,
      `Best score ${info.best || state.score}`,
      'Press R or CLICK to run again',
    ], '#7ddb6a');
  } else if (screen === SCREEN_PLAY) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE jump  •  ↓ slide  •  P pause', VIEW.width / 2, VIEW.height - 52);
    ctx.restore();
  }
}

// The Clockwork Lighthouse — render.js
// One job: painting. Canvas 2D only, layered gradients for a painted look,
// parallax cliff silhouettes, warm lamp glow, characters that read by
// silhouette. Every decorative wobble comes from the seeded RNG, so the same
// seed paints the same frame. No images, no network — everything is drawn.

(function () {
  'use strict';

  var C = window.LH_CONFIG;
  var P = C.PALETTE;
  var R = window.LH_RANDOM;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function vgrad(ctx, x, y, w, h, top, bottom) {
    var g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  function glow(ctx, x, y, radius, color, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
  }

  // Stars, deterministic from the seed.
  function drawStars(ctx, rng, count, top, bottom) {
    ctx.fillStyle = '#fff8e0';
    for (var i = 0; i < count; i++) {
      var x = rng() * C.CFG.WIDTH;
      var y = top + rng() * (bottom - top);
      var s = 0.6 + rng() * 1.6;
      ctx.globalAlpha = 0.35 + rng() * 0.6;
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  }

  // Layered cliff silhouettes with seeded jitter — the parallax look.
  function drawCliffs(ctx, rng, baseY, color, amp, step) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, C.CFG.HEIGHT);
    ctx.lineTo(0, baseY + R.jitter(rng, amp));
    for (var x = 0; x <= C.CFG.WIDTH; x += step) {
      ctx.lineTo(x, baseY + R.jitter(rng, amp));
    }
    ctx.lineTo(C.CFG.WIDTH, C.CFG.HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  function drawSea(ctx, rng, topY) {
    vgrad(ctx, 0, topY, C.CFG.WIDTH, C.CFG.SCENE_BOTTOM - topY, P.sea, P.seaLight);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 7; i++) {
      var y = topY + 18 + rng() * (C.CFG.SCENE_BOTTOM - topY - 30);
      var x0 = rng() * 900;
      var len = 60 + rng() * 180;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.quadraticCurveTo(x0 + len / 2, y - 5, x0 + len, y);
      ctx.stroke();
    }
  }

  function drawMoon(ctx, x, y) {
    glow(ctx, x, y, 90, '#ffeec2', 0.5);
    ctx.fillStyle = '#ffedbe';
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,170,110,0.6)';
    ctx.beginPath();
    ctx.arc(x - 10, y - 6, 7, 0, Math.PI * 2);
    ctx.arc(x + 12, y + 10, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mira: teal cloak, red scarf, dark hair — reads by silhouette.
  function drawMira(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // cloak
    ctx.fillStyle = P.teal;
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.lineTo(-26, 10);
    ctx.lineTo(26, 10);
    ctx.closePath();
    ctx.fill();
    // head
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(0, -88, 16, 0, Math.PI * 2);
    ctx.fill();
    // hair
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.arc(0, -92, 17, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-17, -92, 6, 26);
    ctx.fillRect(11, -92, 6, 26);
    // red scarf — the signature
    ctx.fillStyle = P.red;
    ctx.fillRect(-18, -76, 36, 9);
    ctx.beginPath();
    ctx.moveTo(10, -68);
    ctx.lineTo(26, -46);
    ctx.lineTo(16, -66);
    ctx.closePath();
    ctx.fill();
    // lantern in hand
    glow(ctx, 34, -30, 26, P.gold, 0.7);
    ctx.fillStyle = P.brass;
    ctx.fillRect(28, -44, 12, 22);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(30, -40, 8, 14);
    ctx.restore();
  }

  // Old Bram: grey beard, brown coat, flat cap.
  function drawBram(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#5a4632';
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.lineTo(-30, 10);
    ctx.lineTo(30, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(0, -92, 17, 0, Math.PI * 2);
    ctx.fill();
    // beard
    ctx.fillStyle = '#d8d2c4';
    ctx.beginPath();
    ctx.moveTo(-16, -88);
    ctx.quadraticCurveTo(0, -52, 16, -88);
    ctx.quadraticCurveTo(8, -78, 0, -80);
    ctx.quadraticCurveTo(-8, -78, -16, -88);
    ctx.fill();
    // cap
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath();
    ctx.arc(0, -100, 18, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-20, -102, 40, 5);
    // walking stick
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(34, -70);
    ctx.lineTo(38, 10);
    ctx.stroke();
    ctx.restore();
  }

  // Pip the gull: white body, orange beak, jaunty crest.
  function drawPip(ctx, x, y, scale, bob) {
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#f4f6f8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(26, -22, 15, 0, Math.PI * 2);
    ctx.fill();
    // beak
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.moveTo(38, -26);
    ctx.lineTo(56, -20);
    ctx.lineTo(38, -15);
    ctx.closePath();
    ctx.fill();
    // eye
    ctx.fillStyle = '#1d2733';
    ctx.beginPath();
    ctx.arc(30, -26, 3, 0, Math.PI * 2);
    ctx.fill();
    // crest
    ctx.strokeStyle = '#f4f6f8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, -36);
    ctx.lineTo(16, -48);
    ctx.stroke();
    // wing
    ctx.fillStyle = '#d5dde3';
    ctx.beginPath();
    ctx.ellipse(-6, -4, 22, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // The Tide Ghost: translucent, pale blue, drifting.
  function drawGhost(ctx, x, y, scale, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    var g = ctx.createLinearGradient(0, -110, 0, 10);
    g.addColorStop(0, '#cfe8ff');
    g.addColorStop(1, 'rgba(160,200,240,0.15)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -110);
    ctx.arc(0, -88, 20, Math.PI, 0);
    ctx.lineTo(22, 10);
    ctx.quadraticCurveTo(11, -2, 0, 10);
    ctx.quadraticCurveTo(-11, -2, -22, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#12324a';
    ctx.beginPath();
    ctx.arc(-8, -90, 3.5, 0, Math.PI * 2);
    ctx.arc(8, -90, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- room scenes -------------------------------------------------------
  // Each room paints its own backdrop. Hotspot objects are drawn here too,
  // so the glowing markers sit on real, visible things.

  function paintCottage(ctx, state, rng) {
    vgrad(ctx, 0, C.CFG.SCENE_TOP, C.CFG.WIDTH, C.CFG.SCENE_BOTTOM - C.CFG.SCENE_TOP, '#8a5a34', '#5a3a20');
    // wooden planks
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (var y = 60; y < C.CFG.SCENE_BOTTOM; y += 46) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(C.CFG.WIDTH, y); ctx.stroke();
    }
    // hearth glow, left
    glow(ctx, 205, 235, 150, '#ff8c2e', 0.55);
    ctx.fillStyle = P.stoneDark;
    ctx.fillRect(140, 170, 130, 140);
    ctx.fillStyle = '#2a1a0e';
    ctx.fillRect(165, 230, 80, 80);
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.moveTo(185, 300); ctx.quadraticCurveTo(205, 250, 225, 300); ctx.closePath();
    ctx.fill();
    // window with the storm sea
    ctx.fillStyle = '#1b2a4a';
    ctx.fillRect(560, 110, 170, 130);
    ctx.fillStyle = P.sea;
    ctx.fillRect(570, 120, 150, 110);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(570, 200); ctx.quadraticCurveTo(620, 190, 720, 205); ctx.stroke();
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = 8;
    ctx.strokeRect(560, 110, 170, 130);
    ctx.beginPath(); ctx.moveTo(645, 110); ctx.lineTo(645, 240); ctx.stroke();
    // rug (mat hotspot)
    ctx.fillStyle = '#7a2e2e';
    ctx.beginPath(); ctx.ellipse(610, 572, 110, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(610, 572, 88, 18, 0, 0, Math.PI * 2); ctx.stroke();
    // door (hotspot)
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(1075, 170, 130, 330);
    ctx.fillStyle = '#5d3d22';
    ctx.fillRect(1085, 180, 110, 310);
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(1185, 340, 9, 0, Math.PI * 2); ctx.fill();
    if (state.flags.doorUnlocked) {
      ctx.fillStyle = '#1b2a4a';
      ctx.fillRect(1090, 185, 40, 300);
    }
    // chart table
    ctx.fillStyle = P.wood;
    ctx.fillRect(770, 430, 200, 18);
    ctx.fillRect(790, 448, 14, 60);
    ctx.fillRect(936, 448, 14, 60);
    ctx.fillStyle = P.paper;
    ctx.fillRect(800, 385, 140, 48);
    ctx.strokeStyle = '#7fb3d5';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(810, 420); ctx.quadraticCurveTo(850, 395, 930, 415); ctx.stroke();
    // gear box
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(950, 480, 120, 85);
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(1010, 470, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath(); ctx.arc(1010, 470, 8, 0, Math.PI * 2); ctx.fill();
    // lantern hook
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(205, 170); ctx.quadraticCurveTo(230, 200, 205, 225); ctx.stroke();
    if (!state.flags.lanternGot) {
      glow(ctx, 205, 250, 40, P.gold, 0.6);
      ctx.fillStyle = P.brass;
      ctx.fillRect(196, 232, 18, 34);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(199, 238, 12, 22);
    }
    drawBram(ctx, 435, 545, 1.6);
    drawMira(ctx, 660, 560, 1.6);
  }

  function paintBase(ctx, state, rng) {
    vgrad(ctx, 0, C.CFG.SCENE_TOP, C.CFG.WIDTH, 420, P.skyStormTop, P.skyStormBottom);
    drawStars(ctx, rng, 24, 50, 180);
    drawMoon(ctx, 1090, 120);
    drawCliffs(ctx, rng, 430, P.cliffFar, 26, 90);
    // lighthouse tower
    ctx.fillStyle = '#8a7a66';
    ctx.beginPath();
    ctx.moveTo(600, 500); ctx.lineTo(620, 150); ctx.lineTo(660, 150); ctx.lineTo(680, 500);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b5a48';
    ctx.fillRect(600, 240, 80, 16);
    ctx.fillRect(604, 340, 72, 14);
    // tower top
    ctx.fillStyle = '#3a3230';
    ctx.fillRect(606, 110, 68, 44);
    glow(ctx, 640, 132, 60, state.flags.lampLit ? '#ffe9a8' : '#ffd97a', state.flags.lampLit ? 0.9 : 0.25);
    // ground
    ctx.fillStyle = P.stone;
    ctx.fillRect(0, 500, C.CFG.WIDTH, C.CFG.SCENE_BOTTOM - 500);
    ctx.fillStyle = P.stoneDark;
    ctx.fillRect(0, 500, C.CFG.WIDTH, 10);
    // winch
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(560, 300, 160, 140);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(640, 360, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(640, 360); ctx.lineTo(640, 300); ctx.stroke();
    if (state.flags.cogInstalled) {
      ctx.fillStyle = P.brass;
      ctx.beginPath(); ctx.arc(640, 360, 18, 0, Math.PI * 2); ctx.fill();
    }
    // oil barrel
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath(); ctx.ellipse(230, 485, 60, 75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(230, 445, 58, 18, 0, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(230, 520, 58, 18, 0, 0, Math.PI); ctx.stroke();
    // clock face
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.arc(1025, 215, 82, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(1025, 215, 82, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1d2733';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1025, 215); ctx.lineTo(1025, 160); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1025, 215); ctx.lineTo(1075, 235); ctx.stroke();
    // tide dial under the clock
    ctx.fillStyle = '#22465c';
    ctx.fillRect(975, 305, 100, 26);
    ctx.fillStyle = tideLowText(state) ? '#7fd08a' : '#e8b64c';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(tideLowText(state) ? 'LOW TIDE' : 'TIDE IN', 1025, 323);
    ctx.textAlign = 'left';
    drawMira(ctx, 420, 560, 1.6);
  }

  function tideLowText(state) {
    var W = window.LH_WORLD;
    return W.tideLow();
  }

  function paintLamp(ctx, state, rng) {
    vgrad(ctx, 0, C.CFG.SCENE_TOP, C.CFG.WIDTH, C.CFG.SCENE_BOTTOM - C.CFG.SCENE_TOP, '#2c3a4a', '#1a2432');
    // great lens: concentric brass rings and glass
    var lit = state.flags.lampLit;
    glow(ctx, 640, 250, lit ? 320 : 190, '#ffe9a8', lit ? 0.95 : 0.35);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(640, 250, 140, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(640, 250, 110, 0, Math.PI * 2); ctx.stroke();
    var lensGrad = ctx.createRadialGradient(640, 250, 10, 640, 250, 135);
    lensGrad.addColorStop(0, lit ? '#fff6c8' : state.flags.lensClean ? '#bfe3ea' : '#7a8a7a');
    lensGrad.addColorStop(1, lit ? '#ffd97a' : state.flags.lensClean ? '#5a8a9a' : '#4a5a4a');
    ctx.fillStyle = lensGrad;
    ctx.beginPath(); ctx.arc(640, 250, 135, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(570, 180); ctx.lineTo(620, 230); ctx.stroke();
    // lamp housing below the lens
    ctx.fillStyle = '#3a3230';
    ctx.fillRect(900, 400, 200, 140);
    ctx.fillStyle = lit ? '#ffe9a8' : '#6b5a48';
    ctx.fillRect(930, 370, 140, 40);
    // clockwork socket
    ctx.fillStyle = '#4a3a28';
    ctx.fillRect(150, 410, 130, 130);
    ctx.fillStyle = '#1d2733';
    ctx.fillRect(195, 450, 40, 40);
    if (state.flags.clockWound) {
      ctx.strokeStyle = P.brassLight;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(215, 470, 30, 0, Math.PI * 2); ctx.stroke();
    }
    // floor + gears on the wall
    ctx.fillStyle = '#2a2622';
    ctx.fillRect(0, 560, C.CFG.WIDTH, C.CFG.SCENE_BOTTOM - 560);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 5;
    for (var i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(300 + i * 60, 600, 22, 0, Math.PI * 2); ctx.stroke();
    }
    drawMira(ctx, 430, 560, 1.6);
  }

  function paintCliff(ctx, state, rng) {
    vgrad(ctx, 0, C.CFG.SCENE_TOP, C.CFG.WIDTH, 380, P.skyDuskTop, P.skyDuskBottom);
    drawStars(ctx, rng, 40, 50, 200);
    drawMoon(ctx, 220, 130);
    drawSea(ctx, rng, 380);
    drawCliffs(ctx, rng, 520, P.cliffFar, 30, 110);
    drawCliffs(ctx, rng, 600, P.cliffNear, 22, 80);
    ctx.fillStyle = '#2c3846';
    ctx.fillRect(0, 560, C.CFG.WIDTH, C.CFG.SCENE_BOTTOM - 560);
    // gull nest
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(930, 455, 100, 28, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(930, 448, 80, 20, 0, 0, Math.PI * 2); ctx.stroke();
    if (!state.flags.featherGot) {
      ctx.fillStyle = '#f2f2f2';
      ctx.beginPath(); ctx.ellipse(900, 440, 16, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    }
    // lighthouse in the distance
    ctx.fillStyle = '#3a3230';
    ctx.fillRect(90, 330, 46, 190);
    ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#5a4a3a';
    ctx.fillRect(82, 310, 62, 24);
    if (state.flags.lampLit) glow(ctx, 113, 322, 70, '#ffe9a8', 0.8);
    drawPip(ctx, 1010, 250, 1.1, Math.sin(state.minutes) * 2);
    drawMira(ctx, 480, 560, 1.6);
  }

  function paintCave(ctx, state, rng) {
    vgrad(ctx, 0, C.CFG.SCENE_TOP, C.CFG.WIDTH, C.CFG.SCENE_BOTTOM - C.CFG.SCENE_TOP, '#0e1a28', '#1d3a4a');
    // rock walls
    ctx.fillStyle = '#16222e';
    ctx.beginPath();
    ctx.moveTo(0, C.CFG.SCENE_TOP);
    ctx.lineTo(240, C.CFG.SCENE_TOP);
    ctx.lineTo(180, C.CFG.SCENE_BOTTOM);
    ctx.lineTo(0, C.CFG.SCENE_BOTTOM);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(C.CFG.WIDTH, C.CFG.SCENE_TOP);
    ctx.lineTo(1060, C.CFG.SCENE_TOP);
    ctx.lineTo(1120, C.CFG.SCENE_BOTTOM);
    ctx.lineTo(C.CFG.WIDTH, C.CFG.SCENE_BOTTOM);
    ctx.closePath(); ctx.fill();
    // stalactites
    ctx.fillStyle = '#1d2f40';
    for (var i = 0; i < 6; i++) {
      var sx = 280 + i * 130 + R.jitter(rng, 20);
      ctx.beginPath();
      ctx.moveTo(sx - 18, C.CFG.SCENE_TOP);
      ctx.lineTo(sx, C.CFG.SCENE_TOP + 60 + R.jitter(rng, 30));
      ctx.lineTo(sx + 18, C.CFG.SCENE_TOP);
      ctx.closePath(); ctx.fill();
    }
    // tide pool with glow
    glow(ctx, 540, 505, 170, '#7fd0d8', 0.5);
    ctx.fillStyle = '#2e6a7a';
    ctx.beginPath(); ctx.ellipse(540, 505, 160, 55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(540, 505, 120, 38, 0, 0, Math.PI * 2); ctx.stroke();
    // ghost bell
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1010, 160); ctx.lineTo(1010, 200); ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.moveTo(1010, 200);
    ctx.quadraticCurveTo(975, 260, 970, 300);
    ctx.lineTo(1050, 300);
    ctx.quadraticCurveTo(1045, 260, 1010, 200);
    ctx.fill();
    glow(ctx, 1010, 250, 60, P.gold, 0.3);
    // tide dial on the cave wall
    ctx.fillStyle = '#0e1a28';
    ctx.fillRect(270, 120, 280, 60);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(270, 120, 280, 60);
    ctx.fillStyle = '#f4ead2';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TIDE: ' + (window.LH_WORLD.tideLow() ? 'LOW — CAVE OPEN' : 'HIGH — WAIT'), 410, 156);
    ctx.textAlign = 'left';
    drawGhost(ctx, 725, 510, 1.4, 0.75);
    drawMira(ctx, 300, 560, 1.6);
  }

  // --- markers, HUD, dialogue, endings ------------------------------------

  function drawHotspotMarkers(ctx, state, hover) {
    var W = window.LH_WORLD;
    var list = W.hotspotsFor(state.room);
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      var cx = h.x + h.w / 2;
      var cy = h.y + h.h / 2;
      var active = (hover && hover.id === h.id) || (state.focusIndex === i && state.focusTarget === 'hotspot');
      var pulse = 0.55 + 0.35 * Math.sin(state.minutes * 0.6 + i);
      ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(255,217,122,' + pulse.toFixed(2) + ')';
      ctx.lineWidth = active ? 4 : 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, h.x, h.y, h.w, h.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      // small golden dot at the centre
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(cx, cy, active ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      if (active) {
        ctx.font = 'bold 19px Georgia, serif';
        var tw = ctx.measureText(h.label).width;
        ctx.fillStyle = 'rgba(20,28,40,0.85)';
        roundRect(ctx, cx - tw / 2 - 10, h.y - 34, tw + 20, 28, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'center';
        ctx.fillText(h.label, cx, h.y - 14);
        ctx.textAlign = 'left';
      }
    }
    // exit arrows
    var exits = C.EXITS[state.room] || [];
    for (var j = 0; j < exits.length; j++) {
      var e = exits[j];
      var locked = (e.needs === 'doorUnlocked' && !state.flags.doorUnlocked) || (e.needs === 'tideLow' && !window.LH_WORLD.tideLow());
      ctx.fillStyle = locked ? 'rgba(160,160,160,0.8)' : '#ffd97a';
      ctx.beginPath();
      ctx.moveTo(e.x, e.y - 16);
      ctx.lineTo(e.x + 18, e.y);
      ctx.lineTo(e.x, e.y + 16);
      ctx.lineTo(e.x - 8, e.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,28,40,0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillStyle = '#fff';
      if (e.x > 900) {
        ctx.textAlign = 'right';
        ctx.fillText(locked ? 'Locked' : e.label, e.x - 24, e.y + 5);
        ctx.textAlign = 'left';
      } else {
        ctx.fillText(locked ? 'Locked' : e.label, e.x + 24, e.y + 5);
      }
    }
  }

  function drawTopBar(ctx, state, roomLabel, centerLabel) {
    ctx.fillStyle = '#141c28';
    ctx.fillRect(0, 0, C.CFG.WIDTH, C.CFG.TOPBAR_H);
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(roomLabel || C.ROOMS[state.room].name, 18, 31);
    ctx.fillStyle = '#f4ead2';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(centerLabel || ('Dawn in ' + window.LH_WORLD.timeToDawn()), 640, 30);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('Gears ' + state.gears + '/' + C.CFG.GEARS_TOTAL + '   Puzzles ' + Math.min(window.LH_WORLD.stage(), 7) + '/7', 1262, 30);
    ctx.textAlign = 'left';
  }

  function drawInventory(ctx, state, hover) {
    var y = C.CFG.HEIGHT - C.CFG.INV_H;
    ctx.fillStyle = '#1d2733';
    ctx.fillRect(0, y, C.CFG.WIDTH, C.CFG.INV_H);
    ctx.strokeStyle = '#3a4a5c';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(C.CFG.WIDTH, y); ctx.stroke();
    ctx.fillStyle = '#8a9ab0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('INVENTORY', 16, y + 24);
    var x = 130;
    var items = state.inventory;
    for (var i = 0; i < items.length; i++) {
      var it = C.ITEMS[items[i]];
      if (!it) continue;
      var sel = state.selectedItem === it.id;
      ctx.fillStyle = sel ? '#ffd97a' : '#2c3846';
      roundRect(ctx, x, y + 10, 58, 58, 10);
      ctx.fill();
      ctx.strokeStyle = sel ? '#fff' : '#5a6b7d';
      ctx.lineWidth = sel ? 3 : 2;
      roundRect(ctx, x, y + 10, 58, 58, 10);
      ctx.stroke();
      ctx.fillStyle = it.color;
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.icon, x + 29, y + 46);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f4ead2';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.label, x + 29, y + 72);
      ctx.textAlign = 'left';
      x += 118;
    }
    if (items.length === 0) {
      ctx.fillStyle = '#8a9ab0';
      ctx.font = '16px Georgia, serif';
      ctx.fillText('(empty — click things in the scene to pick them up)', 130, y + 44);
    }
    // hint + journal buttons, right side
    ctx.fillStyle = '#2c3846';
    roundRect(ctx, 1060, y + 14, 90, 48, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HINT (H)', 1105, y + 44);
    ctx.fillStyle = '#2c3846';
    roundRect(ctx, 1160, y + 14, 100, 48, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillText('JOURNAL (J)', 1210, y + 44);
    ctx.textAlign = 'left';
  }

  function drawMessage(ctx, state) {
    var y = C.CFG.HEIGHT - C.CFG.INV_H - 30;
    ctx.fillStyle = 'rgba(20,28,40,0.82)';
    var w = Math.min(1100, ctx.measureText(state.message).width + 36);
    roundRect(ctx, (C.CFG.WIDTH - w) / 2, y - 4, w, 26, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, C.CFG.WIDTH / 2, y + 15);
    ctx.textAlign = 'left';
  }

  function drawDialogue(ctx, state) {
    var node = window.LH_WORLD.dialogueNode();
    if (!node) return;
    var bw = 860;
    var bx = (C.CFG.WIDTH - bw) / 2;
    var by = 480;
    var bh = 138;
    ctx.fillStyle = 'rgba(18,24,36,0.94)';
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 3;
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.stroke();
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(node.speaker, bx + 24, by + 32);
    ctx.fillStyle = '#f4ead2';
    ctx.font = '22px Georgia, serif';
    wrapText(ctx, node.text, bx + 24, by + 62, bw - 48, 27);
    ctx.fillStyle = '#8ab8d8';
    ctx.font = 'italic 17px Georgia, serif';
    var opts = node.options || [];
    if (opts.length > 0) {
      var line = opts.map(function (o, i) { return (i + 1) + '. ' + o.label; }).join('    ');
      ctx.fillText(line, bx + 24, by + 118);
    }
  }

  function wrapText(ctx, text, x, y, maxW, lh) {
    var words = text.split(' ');
    var line = '';
    var yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = words[i];
        yy += lh;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  function drawJournal(ctx, state) {
    ctx.fillStyle = 'rgba(10,14,22,0.85)';
    ctx.fillRect(0, 0, C.CFG.WIDTH, C.CFG.HEIGHT);
    ctx.fillStyle = P.paper;
    roundRect(ctx, 240, 80, 800, 520, 16);
    ctx.fill();
    ctx.fillStyle = '#1d2733';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText("Mira's Journal", 280, 130);
    ctx.font = '19px Georgia, serif';
    var y = 170;
    for (var i = 0; i < state.journal.length; i++) {
      ctx.fillText('• ' + state.journal[i], 280, y);
      y += 30;
      if (y > 560) break;
    }
    ctx.fillStyle = '#7a5a2a';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Press J to close the journal.', 280, 570);
  }

  function drawEnding(ctx, state) {
    var titles = {
      bright: 'The light is lit — Bright Dawn',
      dim: 'The light is lit — Dim Dawn',
      secret: 'The light is lit — The Star-Chart Wakes',
    };
    var subs = {
      bright: 'All five brass gears found. Dawn breaks gold over the sea, and the fleet sails home by your light.',
      dim: 'The lamp burns, though some gears are still hidden. The fleet will find its way — barely.',
      secret: 'Five gears, the ghost bell, and the lamp: the star-chart blooms above the sea. Anselm is free at last.',
    };
    vgrad(ctx, 0, 0, C.CFG.WIDTH, C.CFG.HEIGHT, P.skyDawnTop, P.skyDawnBottom);
    var rng = R.rngFor(state.seed, 99);
    drawStars(ctx, rng, 30, 0, 200);
    glow(ctx, 640, 300, 340, '#ffe9a8', 0.9);
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath(); ctx.arc(640, 300, 90, 0, Math.PI * 2); ctx.fill();
    drawSea(ctx, rng, 470);
    drawCliffs(ctx, rng, 560, P.cliffFar, 20, 100);
    // the lighthouse, lamp blazing
    ctx.fillStyle = '#8a7a66';
    ctx.fillRect(180, 240, 70, 320);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(170, 200, 90, 44);
    glow(ctx, 215, 222, 120, '#ffe9a8', 0.95);
    ctx.fillStyle = 'rgba(20,28,40,0.88)';
    roundRect(ctx, 340, 90, 600, 150, 16);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(titles[state.ending] || 'The light is lit', 640, 150);
    ctx.fillStyle = '#f4ead2';
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'left';
    wrapText(ctx, subs[state.ending] || '', 364, 185, 552, 26);
    ctx.fillStyle = '#1d2733';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Gears ' + state.gears + '/5   •   Moves ' + state.moves + '   •   Thank you for playing!', 640, 440);
    ctx.textAlign = 'left';
    drawMira(ctx, 640, 600, 1.2);
  }

  // --- the main entry ------------------------------------------------------

  function render(canvas, state, hover) {
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, C.CFG.WIDTH, C.CFG.HEIGHT);
    if (state.ending) {
      drawEnding(ctx, state);
      drawTopBar(ctx, state, 'The Clockwork Lighthouse', 'Dawn has broken — the fleet is coming home');
      drawInventory(ctx, state, hover);
      return;
    }
    var rng = R.rngFor(state.seed, 7);
    if (state.room === 'cottage') paintCottage(ctx, state, rng);
    else if (state.room === 'base') paintBase(ctx, state, rng);
    else if (state.room === 'lamp') paintLamp(ctx, state, rng);
    else if (state.room === 'cliff') paintCliff(ctx, state, rng);
    else paintCave(ctx, state, rng);
    drawHotspotMarkers(ctx, state, hover);
    drawTopBar(ctx, state);
    if (!state.dialogue) drawMessage(ctx, state);
    drawInventory(ctx, state, hover);
    drawDialogue(ctx, state);
    if (state.journalOpen) drawJournal(ctx, state);
    if (state.paused) {
      ctx.fillStyle = 'rgba(10,14,22,0.7)';
      ctx.fillRect(0, 0, C.CFG.WIDTH, C.CFG.HEIGHT);
      ctx.fillStyle = '#f4ead2';
      ctx.font = 'bold 40px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Paused — press Esc to continue', 640, 360);
      ctx.textAlign = 'left';
    }
  }

  window.LH_RENDER = { render: render, drawMira: drawMira, drawBram: drawBram, drawPip: drawPip, drawGhost: drawGhost };
})();

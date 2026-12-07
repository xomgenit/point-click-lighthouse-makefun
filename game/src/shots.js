// The Clockwork Lighthouse — shots.js
// One job: staging the four screenshots. Each shot sets the game to a fixed,
// seeded state (the same code the player plays), paints twice so every glow
// and gradient settles, then raises window.__shotReady. Real renders of the
// game's own code — nothing is drawn only for the camera.
//   ?shot=1 — the cottage: Mira + Old Bram, a dialogue line, 3 glowing
//               hotspots, inventory with Brass Key + Oil Can.
//   ?shot=2 — the Lamp Room mid-puzzle: lens + winch, a dialogue line,
//               inventory with Cogwheel + Lens Cloth.
//   ?shot=3 — the Tide Cave: tide dial + the Tide Ghost, inventory with
//               Tide Chart + Rope, a dialogue line.
//   ?shot=4 — the lamp lit, dawn breaking, "Bright Dawn", gears 5/5.

(function () {
  'use strict';

  var W = window.LH_WORLD;

  function baseState(seed) {
    W.reset(seed || 1);
    var st = W.state;
    st.minutes = 0;
    return st;
  }

  function stageShot(n, seed) {
    var st = baseState(seed);
    var D = window.LH_DIALOGUE;
    if (n === 1) {
      st.room = 'cottage';
      st.inventory = ['brasskey', 'oilcan', 'cloth'];
      st.flags.keyFound = true;
      st.dialogue = { npc: 'bram', node: 'start' };
      var node = D.BRAM.start;
      W.say(node.speaker + ': ' + node.text);
      st.focusIndex = 1;
      st.focusTarget = 'hotspot';
    } else if (n === 2) {
      st.room = 'lamp';
      st.inventory = ['cogwheel', 'cloth'];
      st.flags.doorUnlocked = true;
      st.flags.lanternLit = true;
      st.minutes = 120;
      st.dialogue = { npc: 'mira', node: 'lens' };
      W.say('Mira: ' + D.MIRA_THOUGHTS.lens);
      st.focusIndex = 0;
      st.focusTarget = 'hotspot';
    } else if (n === 3) {
      st.room = 'cave';
      st.inventory = ['tidechart', 'rope'];
      st.flags.doorUnlocked = true;
      st.flags.lanternLit = true;
      st.flags.winchFixed = true;
      st.flags.chartGot = true;
      st.flags.caveEntered = true;
      st.flags.clothWet = true;
      st.minutes = 150; // tide level 5: low tide, cave open
      st.dialogue = { npc: 'ghost', node: 'start' };
      var g = D.GHOST.start;
      W.say(g.speaker + ': ' + g.text);
      st.focusIndex = 0;
      st.focusTarget = 'hotspot';
    } else if (n === 4) {
      st.room = 'lamp';
      st.inventory = ['crank', 'lantern'];
      st.flags.doorUnlocked = true;
      st.flags.lanternLit = true;
      st.flags.winchFixed = true;
      st.flags.lensClean = true;
      st.flags.clockWound = true;
      st.flags.lampLit = true;
      st.flags.crankGot = true;
      st.flags.caveEntered = true;
      st.gears = 5;
      st.gearsFound = { cottage: true, base: true, lamp: true, cliff: true, cave: true };
      st.ending = 'bright';
      st.minutes = 300;
      st.moves = 42;
    }
    return st;
  }

  // Paint the staged scene twice, then signal the screenshot driver.
  function takeShot(canvas, n, seed) {
    stageShot(n, seed);
    var st = W.state;
    window.LH_RENDER.render(canvas, st, null);
    window.LH_RENDER.render(canvas, st, null);
    window.__shotReady = true;
    document.title = 'SHOT ' + n + ' ready';
    return true;
  }

  function maybeShot(canvas) {
    var q = new URLSearchParams(window.location.search);
    var n = parseInt(q.get('shot') || '0', 10);
    if (!n || n < 1 || n > 4) return false;
    var seed = parseInt(q.get('seed') || '1', 10);
    return takeShot(canvas, n, seed);
  }

  window.LH_SHOTS = { stageShot: stageShot, takeShot: takeShot, maybeShot: maybeShot };
})();

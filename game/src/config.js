// The Clockwork Lighthouse — config.js
// One job: every constant the rest of the game shares. No logic, no drawing.
// Canvas is a fixed 1280x720 logical field, scaled by CSS to the window.

(function () {
  'use strict';

  var CFG = {
    WIDTH: 1280,
    HEIGHT: 720,
    TOPBAR_H: 46,
    INV_H: 88,
    SCENE_TOP: 46,
    SCENE_BOTTOM: 632,
    SEED: 1,
    DAWN_MINUTES: 360, // six hours from dusk to dawn, compressed
    GEARS_TOTAL: 5,
    TITLE: 'The Clockwork Lighthouse',
    SUBTITLE: 'A point-and-click adventure on a storm island',
  };

  // The five explorable rooms, in the order the player meets them.
  var ROOMS = {
    cottage: { id: 'cottage', name: "Keeper's Cottage", sky: 'cottage', mood: 'warm' },
    base: { id: 'base', name: 'Lighthouse Base', sky: 'storm', mood: 'stone' },
    lamp: { id: 'lamp', name: 'Lamp Room', sky: 'storm', mood: 'brass' },
    cliff: { id: 'cliff', name: 'Cliff Path', sky: 'sea', mood: 'wind' },
    cave: { id: 'cave', name: 'Tide Cave', sky: 'cave', mood: 'deep' },
  };

  // Room order for the top bar / journal.
  var ROOM_ORDER = ['cottage', 'base', 'lamp', 'cliff', 'cave'];

  // The nine inventory items. `icon` is a short glyph drawn on the strip;
  // `label` is the name the player sees.
  var ITEMS = {
    oilcan: { id: 'oilcan', label: 'Oil Can', icon: 'O', color: '#c98a2e' },
    cloth: { id: 'cloth', label: 'Lens Cloth', icon: 'C', color: '#e8e0c8' },
    brasskey: { id: 'brasskey', label: 'Brass Key', icon: 'K', color: '#e8b64c' },
    lantern: { id: 'lantern', label: 'Storm Lantern', icon: 'L', color: '#ffb347' },
    cogwheel: { id: 'cogwheel', label: 'Cogwheel', icon: 'G', color: '#b08d3e' },
    rope: { id: 'rope', label: 'Rope', icon: 'R', color: '#a9805a' },
    tidechart: { id: 'tidechart', label: 'Tide Chart', icon: 'T', color: '#7fb3d5' },
    feather: { id: 'feather', label: 'Gull Feather', icon: 'F', color: '#f2f2f2' },
    crank: { id: 'crank', label: 'Music-Box Crank', icon: 'M', color: '#d4a017' },
  };

  var ITEM_ORDER = ['brasskey', 'oilcan', 'lantern', 'cloth', 'cogwheel', 'rope', 'tidechart', 'feather', 'crank'];

  // Painted palette: dusky blues, warm lamp gold, sea green, storm grey.
  var PALETTE = {
    skyDuskTop: '#1b2a4a',
    skyDuskBottom: '#e88a4a',
    skyStormTop: '#232c3d',
    skyStormBottom: '#5a6b7d',
    skyDawnTop: '#2c4a7a',
    skyDawnBottom: '#ffc46b',
    sea: '#22465c',
    seaLight: '#3a7a8c',
    cliffFar: '#3d4a5c',
    cliffNear: '#232c38',
    stone: '#6b6258',
    stoneDark: '#4a423a',
    wood: '#7a5230',
    woodDark: '#54371f',
    brass: '#c9973f',
    brassLight: '#ffd97a',
    gold: '#ffb347',
    ink: '#1d2733',
    paper: '#f4ead2',
    red: '#c0392b',
    teal: '#2e7f7a',
  };

  window.LH_CONFIG = { CFG: CFG, ROOMS: ROOMS, ROOM_ORDER: ROOM_ORDER, ITEMS: ITEMS, ITEM_ORDER: ITEM_ORDER, PALETTE: PALETTE };

  // Exits are navigation, not hotspots: clickable arrows at the scene edges.
  // `needs` names a flag that must be true before the exit opens.
  var EXITS = {
    cottage: [
      { to: 'base', label: 'Out to the lighthouse', x: 1210, y: 100, needs: 'doorUnlocked', lockedText: 'The lighthouse door is locked. The key must be somewhere in the cottage.' },
    ],
    base: [
      { to: 'cottage', label: 'Back to the cottage', x: 60, y: 330, needs: null, lockedText: '' },
      { to: 'lamp', label: 'Up the spiral stair', x: 640, y: 90, needs: null, lockedText: '' },
      { to: 'cliff', label: 'Out to the cliff path', x: 1180, y: 330, needs: null, lockedText: '' },
    ],
    lamp: [
      { to: 'base', label: 'Down the spiral stair', x: 1180, y: 100, needs: null, lockedText: '' },
    ],
    cliff: [
      { to: 'base', label: 'Back to the lighthouse', x: 60, y: 330, needs: null, lockedText: '' },
      { to: 'cave', label: 'Down to the Tide Cave', x: 1180, y: 100, needs: 'tideLow', lockedText: 'The tide is in — the cave mouth is under water. The tide dial says when it goes out.' },
    ],
    cave: [
      { to: 'cliff', label: 'Climb back to the cliff', x: 1180, y: 100, needs: null, lockedText: '' },
    ],
  };

  // Tide dial: 0..7, low tide at 5 and above. Time moves the dial.
  var TIDE = { LOW_AT: 5, STEPS: 8, START: 2 };

  window.LH_CONFIG.EXITS = EXITS;
  window.LH_CONFIG.TIDE = TIDE;
})();


// The Clockwork Lighthouse — world.js
// One job: the rules and the state. No drawing, no input. Everything the
// player can do flows through here: examine a hotspot, use an item on one,
// walk between rooms, talk, wait for the tide. Pure state in, state out,
// so the scripted play-through and the screenshots stage the same code.

(function () {
  'use strict';

  var C = window.LH_CONFIG;

  // The fourteen clickable hotspots. `at` is the room; x/y/w/h the scene box.
  // `use` names the item the hotspot wants; anything else gets a hint line.
  var HOTSPOTS = [
    { id: 'mat', at: 'cottage', label: 'Worn Mat', x: 500, y: 545, w: 220, h: 55 },
    { id: 'door', at: 'cottage', label: 'Lighthouse Door', x: 1075, y: 170, w: 130, h: 330 },
    { id: 'lanternhook', at: 'cottage', label: 'Lantern Hook', x: 150, y: 170, w: 110, h: 130 },
    { id: 'charttable', at: 'cottage', label: 'Chart Table', x: 770, y: 370, w: 200, h: 130 },
    { id: 'gearbox', at: 'cottage', label: 'Gear Box', x: 950, y: 480, w: 120, h: 85 },
    { id: 'oilbarrel', at: 'base', label: 'Oil Barrel', x: 170, y: 410, w: 120, h: 150 },
    { id: 'winch', at: 'base', label: 'Winch', x: 540, y: 280, w: 230, h: 200 },
    { id: 'clockface', at: 'base', label: 'Clock Face', x: 940, y: 130, w: 170, h: 170 },
    { id: 'lens', at: 'lamp', label: 'Great Lens', x: 470, y: 110, w: 340, h: 280 },
    { id: 'crank', at: 'lamp', label: 'Clockwork Socket', x: 150, y: 410, w: 130, h: 130 },
    { id: 'lamphousing', at: 'lamp', label: 'Lamp Housing', x: 900, y: 370, w: 200, h: 170 },
    { id: 'gullnest', at: 'cliff', label: 'Gull Nest', x: 830, y: 400, w: 200, h: 110 },
    { id: 'tidepool', at: 'cave', label: 'Tide Pool', x: 380, y: 450, w: 320, h: 120 },
    { id: 'ghostbell', at: 'cave', label: 'Ghost Bell', x: 950, y: 160, w: 120, h: 150 },
  ];

  // The characters the player can click to talk to.
  var CHARACTERS = [
    { id: 'bram', at: 'cottage', label: 'Old Bram', x: 380, y: 330, w: 110, h: 220 },
    { id: 'pip', at: 'cliff', label: 'Pip the Gull', x: 950, y: 230, w: 120, h: 90 },
    { id: 'ghost', at: 'cave', label: 'The Tide Ghost', x: 660, y: 280, w: 130, h: 230 },
  ];

  function newGame(seed) {
    return {
      seed: seed || 1,
      room: 'cottage',
      minutes: 0,
      gears: 0,
      gearsFound: { cottage: false, base: false, lamp: false, cliff: false, cave: false },
      inventory: ['oilcan', 'cloth'],
      flags: {
        keyFound: false, doorUnlocked: false,
        lanternGot: false, oilFilled: false, lanternLit: false,
        cogwheelGot: false, ropeGot: false, cogInstalled: false, ropeInstalled: false, winchFixed: false,
        clothWet: false, lensClean: false,
        chartGot: false, caveEntered: false,
        featherGot: false, pipDeal: false, crankGot: false,
        clockWound: false, lampLit: false, bellRung: false,
      },
      selectedItem: null,
      dialogue: null,
      message: 'The lamp died at dusk. Six hours to dawn — and the fleet is coming.',
      journal: ['Dusk. The great lamp is dead. Relight it before the dawn fleet arrives.'],
      hintsUsed: 0,
      focusIndex: 0,
      paused: false,
      journalOpen: false,
      ending: null,
      moves: 0,
    };
  }

  var state = newGame(1);

  function reset(seed) {
    state = newGame(seed);
    return state;
  }

  function hasItem(id) {
    return state.inventory.indexOf(id) >= 0;
  }

  function giveItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function takeItem(id) {
    var i = state.inventory.indexOf(id);
    if (i >= 0) state.inventory.splice(i, 1);
    if (state.selectedItem === id) state.selectedItem = null;
  }

  function logJournal(text) {
    if (state.journal.indexOf(text) < 0) state.journal.push(text);
  }

  function say(text) {
    state.message = text;
  }

  function advance(minutes) {
    state.minutes = Math.min(state.minutes + minutes, 330);
    state.moves++;
  }

  function tideLevel() {
    return (C.TIDE.START + Math.floor(state.minutes / 30)) % C.TIDE.STEPS;
  }

  function tideLow() {
    return tideLevel() >= C.TIDE.LOW_AT;
  }

  function timeToDawn() {
    var left = C.CFG.DAWN_MINUTES - state.minutes;
    var h = Math.floor(left / 60);
    var m = left % 60;
    return h + ':' + (m < 10 ? '0' : '') + m;
  }

  function collectGear(roomId) {
    if (state.gearsFound[roomId]) return false;
    state.gearsFound[roomId] = true;
    state.gears++;
    return true;
  }

  function hotspotsFor(roomId) {
    return HOTSPOTS.filter(function (h) { return h.at === roomId; });
  }

  function charactersFor(roomId) {
    return CHARACTERS.filter(function (c) { return c.at === roomId; });
  }

  function hotspotById(id) {
    for (var i = 0; i < HOTSPOTS.length; i++) if (HOTSPOTS[i].id === id) return HOTSPOTS[i];
    return null;
  }

  // What each hotspot says when examined with empty hands.
  var EXAMINE = {
    mat: 'A worn rug by the door, frayed at the corners. Something hard lumps beneath it.',
    door: 'The lighthouse door: iron-banded oak, locked tight. The key must be near.',
    lanternhook: 'A brass hook by the hearth. A storm lantern hangs here, waiting for a keeper.',
    charttable: 'Sea charts, a brass compass, and a tide table pinned under a paperweight.',
    gearbox: 'A wooden box of spare brass — cogwheels, screws, and something that glints.',
    oilbarrel: 'A barrel of lamp oil, and rainwater beading on its lid from the storm.',
    winch: 'The winch that hauls the lamp housing up to the lens. Its cogwheel is gone and the rope is frayed through.',
    clockface: 'The lighthouse clock, its hands creeping toward dawn. A tide dial turns beneath it.',
    lens: 'The great lens, clouded with salt spray. It needs a clean, damp cloth.',
    crank: 'The clockwork socket — a square hole waiting for a crank handle.',
    lamphousing: 'The lamp housing, lowered for repair. Behind it, something brass glints.',
    gullnest: 'A gull nest of driftwood and seaweed. A white feather lies in it — and something brass.',
    tidepool: 'A still pool in the rock. A rainwater hollow above it holds sweet water, and something glints below.',
    ghostbell: 'A small brass bell on a rusted chain. It has not rung in a hundred years.',
  };

  // The wrong-combination hint for each hotspot: never a dead end, always a nudge.
  var WRONG_USE = {
    mat: 'That does nothing under the mat. Try lifting the mat itself.',
    door: 'That will not open the door. The key is hidden in the cottage.',
    lanternhook: 'Not here. The lantern needs oil first, then the hearth flint.',
    charttable: 'The charts do not need that. Read them — the tide table matters.',
    gearbox: 'The gear box is already open. Take what is inside.',
    oilbarrel: 'The barrel holds oil. Bring the oil can to fill it.',
    winch: 'The winch needs its cogwheel first, then a rope — in that order.',
    clockface: 'The clock wants only time — or the crank, when the clockwork is ready.',
    lens: 'The lens needs a damp cloth, not that. Wet the cloth in the cave pool.',
    crank: 'Only the music-box crank fits this socket.',
    lamphousing: 'The housing will not light yet. Wind the clockwork first.',
    gullnest: 'Pip watches you sharply. He trades, he does not give.',
    tidepool: 'The pool gives rainwater to a cloth, and keeps its own secrets.',
    ghostbell: 'The bell rings only when struck by hand.',
  };

  // Examine a hotspot (empty hands): description, plus any free pickup.
  function examineHotspot(id) {
    var f = state.flags;
    advance(5);
    if (id === 'mat' && !f.keyFound) {
      f.keyFound = true;
      giveItem('brasskey');
      say('Under the mat — the Brass Key! It is warm, as if it was waiting.');
      logJournal('Found the Brass Key under the cottage mat.');
      return 'key';
    }
    if (id === 'gearbox' && !f.cogwheelGot) {
      f.cogwheelGot = true;
      giveItem('cogwheel');
      var g1 = collectGear('cottage');
      say('Inside the gear box: a spare Cogwheel' + (g1 ? ' — and a brass gear, warm to the touch. Gears: ' + state.gears + '/5.' : '.'));
      logJournal('Spare Cogwheel from the gear box. A brass gear hides in every room, Bram says.');
      return 'cogwheel';
    }
    if (id === 'charttable' && !f.chartGot) {
      f.chartGot = true;
      giveItem('tidechart');
      say('You take the Tide Chart. Low tide opens the cave — the dial shows when.');
      logJournal('Took the Tide Chart. The cave opens only at low tide.');
      return 'chart';
    }
    if (id === 'lanternhook' && !f.lanternGot) {
      f.lanternGot = true;
      giveItem('lantern');
      say('You lift the Storm Lantern off its hook. It is heavy, honest brass.');
      logJournal('Took the Storm Lantern. It needs oil and the hearth flint to burn.');
      return 'lantern';
    }
    if (id === 'lanternhook' && f.lanternGot && f.oilFilled && !f.lanternLit) {
      f.lanternLit = true;
      say('You fill the lantern, trim the wick, and strike the flint by the hearth. The Storm Lantern burns steady and gold.');
      logJournal('Storm Lantern lit. The spiral stair is no longer dark.');
      return 'lit';
    }
    if (id === 'door' && !f.doorUnlocked) {
      say('Locked. The key must be somewhere in the cottage — Bram always hides it under something.');
      return 'locked';
    }
    if (id === 'door' && f.doorUnlocked) {
      goRoom('base');
      return 'walk';
    }
    if (id === 'oilbarrel') {
      if (!f.oilFilled && hasItem('oilcan')) {
        f.oilFilled = true;
        say('You fill the Oil Can from the barrel. It sloshes, full and ready.');
        logJournal('Oil Can filled. Now light the lantern at the cottage hearth.');
        return 'oil';
      }
      if (!state.gearsFound.base) {
        collectGear('base');
        say('Behind the barrel — a brass gear! It was wedged against the wall. Gears: ' + state.gears + '/5.');
        return 'gear';
      }
      say(EXAMINE.oilbarrel);
      return 'examine';
    }
    if (id === 'winch') {
      if (!f.ropeGot) {
        f.ropeGot = true;
        giveItem('rope');
        say('The winch rope is frayed through — but a spare coil hangs on the peg. You take the Rope.');
        logJournal('Took the spare Rope from the winch peg.');
        return 'rope';
      }
      if (!f.winchFixed) {
        var missing = [];
        if (!f.cogInstalled) missing.push('its cogwheel');
        if (!f.ropeInstalled) missing.push('a rope');
        say('The winch still needs ' + missing.join(' and ') + '.');
        return 'examine';
      }
      say('The winch turns smooth as a song now. The housing rises when the clockwork wakes.');
      return 'examine';
    }
    if (id === 'clockface') {
      advance(30);
      say('You watch the clock. Half an hour passes; the tide dial turns. The tide is ' + (tideLow() ? 'OUT — the cave is open.' : 'in — the cave waits for low tide.'));
      return 'wait';
    }
    if (id === 'lens') {
      if (!f.lensClean && f.clothWet) {
        f.lensClean = true;
        f.clothWet = false;
        say('You wipe the great lens with the damp cloth. Salt lifts away — the glass gleams like still water.');
        logJournal('Great lens cleaned. Now the clockwork, then the light.');
        return 'clean';
      }
      if (!f.lensClean) {
        say('The great lens is clouded with salt. It needs a damp cloth — wet yours in the cave tide pool.');
        return 'examine';
      }
      say('The lens gleams, clean as still water. Dawn will catch it beautifully.');
      return 'examine';
    }
    if (id === 'lamphousing') {
      if (!state.gearsFound.lamp) {
        collectGear('lamp');
        say('Wedged behind the housing — a brass gear! Gears: ' + state.gears + '/5.');
        return 'gear';
      }
      if (!f.winchFixed) {
        say('The lamp housing sits lowered. The winch must lift it before it can burn.');
        return 'examine';
      }
      if (!f.clockWound) {
        say('The housing is raised, but the clockwork is still. It needs winding with the crank.');
        return 'examine';
      }
      if (!f.lanternLit) {
        say('The housing waits — but the lamp needs your lit lantern to catch. Light the Storm Lantern first.');
        return 'examine';
      }
      return lightLamp();
    }
    if (id === 'gullnest') {
      if (!f.featherGot) {
        f.featherGot = true;
        giveItem('feather');
        var g4 = collectGear('cliff');
        say('You lift a white Gull Feather from the nest' + (g4 ? ' — and a brass gear hidden in the driftwood. Gears: ' + state.gears + '/5.' : '.') + ' Pip shrieks above you: "THIEF! …well. Trader, then."');
        logJournal('Gull Feather from the nest. Pip will trade it for the crank.');
        return 'feather';
      }
      say('The nest is driftwood, seaweed, and one very smug gull.');
      return 'examine';
    }
    if (id === 'tidepool') {
      var msg = '';
      if (!state.gearsFound.cave) {
        collectGear('cave');
        msg = 'Something glints in the pool — a brass gear! Gears: ' + state.gears + '/5. ';
      }
      if (hasItem('cloth') && !f.clothWet) {
        f.clothWet = true;
        msg += 'You dip the Lens Cloth in the rainwater hollow. It is damp now — perfect for the lens.';
        logJournal('Lens Cloth damp with rainwater. The great lens can be cleaned now.');
      } else if (!msg) {
        msg = 'The pool is still and deep. The rainwater hollow above it is sweet and clear.';
      }
      say(msg);
      return 'pool';
    }
    if (id === 'ghostbell') {
      f.bellRung = true;
      say('You pull the chain. The ghost bell rings — low, clear, and impossibly loud. ' + (state.gears === 5 ? 'Somewhere below, the Tide Ghost bows.' : 'Nothing answers yet. Perhaps it waits for all five gears.'));
      logJournal('Rang the ghost bell.' + (state.gears === 5 ? ' The star-chart may wake.' : ''));
      return 'bell';
    }
    if (id === 'crank') {
      say(EXAMINE.crank);
      return 'examine';
    }
    say(EXAMINE[id] || 'You look closely. Nothing more to see.');
    return 'examine';
  }

  // Use a selected inventory item on a hotspot.
  function useItemOn(itemId, hotspotId) {
    var f = state.flags;
    advance(5);
    var wrong = function () {
      say('The ' + (C.ITEMS[itemId] ? C.ITEMS[itemId].label : itemId) + ' does nothing here. ' + (WRONG_USE[hotspotId] || 'Try something else.'));
      return 'wrong';
    };
    if (hotspotId === 'door' && itemId === 'brasskey' && !f.doorUnlocked) {
      f.doorUnlocked = true;
      say('The Brass Key turns with a deep, satisfying clunk. The lighthouse door is open!');
      logJournal('Lighthouse door unlocked.');
      return 'unlock';
    }
    if (hotspotId === 'lanternhook' && itemId === 'oilcan' && f.lanternGot && f.oilFilled && !f.lanternLit) {
      f.lanternLit = true;
      say('You fill the lantern, trim the wick, and strike the flint by the hearth. The Storm Lantern burns steady and gold.');
      logJournal('Storm Lantern lit.');
      return 'lit';
    }
    if (hotspotId === 'winch' && itemId === 'cogwheel' && !f.cogInstalled) {
      f.cogInstalled = true;
      takeItem('cogwheel');
      say('The Cogwheel slots onto the winch axle with a click. Now it needs a rope.');
      return 'cog';
    }
    if (hotspotId === 'winch' && itemId === 'rope' && f.cogInstalled && !f.ropeInstalled) {
      f.ropeInstalled = true;
      f.winchFixed = true;
      takeItem('rope');
      say('You thread the Rope through the winch and haul. The gears catch — the winch turns! The lamp housing rises to the lens.');
      logJournal('Winch repaired: cogwheel and rope. The lamp housing is raised.');
      return 'winch';
    }
    if (hotspotId === 'lens' && itemId === 'cloth' && f.clothWet && !f.lensClean) {
      f.lensClean = true;
      f.clothWet = false;
      say('You wipe the great lens with the damp cloth. Salt lifts away — the glass gleams like still water.');
      logJournal('Great lens cleaned.');
      return 'clean';
    }
    if (hotspotId === 'tidepool' && itemId === 'cloth' && !f.clothWet) {
      f.clothWet = true;
      say('You dip the Lens Cloth in the rainwater hollow. Damp now — perfect for the lens.');
      logJournal('Lens Cloth damp with rainwater.');
      return 'wet';
    }
    if (hotspotId === 'crank' && itemId === 'crank' && !f.clockWound) {
      var missing = [];
      if (!f.lanternLit) missing.push('a lit lantern');
      if (!f.lensClean) missing.push('a clean lens');
      if (!f.winchFixed) missing.push('a fixed winch');
      if (missing.length > 0) {
        say('You fit the crank — but the clockwork will not turn yet. It still needs ' + missing.join(', ') + '.');
        return 'blocked';
      }
      f.clockWound = true;
      say('You wind the clockwork. Tick… tick… tick… The whole lighthouse wakes, brass turning on brass. Now — light the lamp!');
      logJournal('Clockwork wound. The lamp housing is ready. Light the lamp!');
      return 'wound';
    }
    if (hotspotId === 'lamphousing' && itemId === 'lantern' && f.clockWound && !f.lampLit) {
      return lightLamp();
    }
    return wrong();
  }

  // The final sequence: light the lamp, choose the ending.
  function lightLamp() {
    var f = state.flags;
    if (!f.clockWound) {
      say('The lamp cannot burn until the clockwork is wound.');
      return 'blocked';
    }
    if (!f.lanternLit) {
      say('You need a lit lantern to kindle the great lamp. Light the Storm Lantern first.');
      return 'blocked';
    }
    if (!f.lensClean) {
      say('The lens is still clouded — the light would scatter. Clean it first.');
      return 'blocked';
    }
    f.lampLit = true;
    if (state.gears === 5 && f.bellRung) state.ending = 'secret';
    else if (state.gears === 5) state.ending = 'bright';
    else state.ending = 'dim';
    say(state.ending === 'secret'
      ? 'The lamp catches — and the star-chart wakes above the sea!'
      : state.ending === 'bright'
        ? 'The lamp catches! Dawn breaks over the sea, gold and bright.'
        : 'The lamp catches — a dim dawn, but a dawn. The fleet will find its way.');
    logJournal('The lamp is lit. Dawn breaks.');
    return 'lamp';
  }

  // Walk between rooms through an exit arrow.
  function goRoom(roomId) {
    var exits = C.EXITS[state.room] || [];
    for (var i = 0; i < exits.length; i++) {
      if (exits[i].to === roomId) {
        var flag = exits[i].needs;
        if (flag === 'doorUnlocked' && !state.flags.doorUnlocked) { say(exits[i].lockedText); return false; }
        if (flag === 'tideLow' && !tideLow()) { say(exits[i].lockedText); return false; }
        state.room = roomId;
        state.selectedItem = null;
        state.dialogue = null;
        state.focusIndex = 0;
        advance(15);
        if (roomId === 'cave' && !state.flags.caveEntered) {
          state.flags.caveEntered = true;
          logJournal('Entered the Tide Cave at low tide. The Tide Ghost waits here.');
        }
        say('You are in the ' + C.ROOMS[roomId].name + '.');
        return true;
      }
    }
    return false;
  }

  // Dialogue: open the right node for an NPC, remembering past deeds.
  function openDialogue(npcId, nodeId) {
    var tree = window.LH_DIALOGUE[npcId === 'bram' ? 'BRAM' : npcId === 'pip' ? 'PIP' : 'GHOST'];
    var node = nodeId || 'start';
    if (!nodeId) {
      if (npcId === 'bram') {
        if (state.flags.lampLit) node = 'lit';
        else if (state.flags.winchFixed) node = 'winchDone';
        else if (state.flags.doorUnlocked) node = 'doorOpen';
      } else if (npcId === 'pip') {
        if (state.flags.crankGot) node = 'after';
      } else if (npcId === 'ghost') {
        if (state.flags.bellRung && state.gears === 5) node = 'bell';
      }
    }
    if (!tree[node]) node = 'start';
    state.dialogue = { npc: npcId, node: node };
    var n = tree[node];
    say(n.speaker + ': ' + n.text);
    return state.dialogue;
  }

  function dialogueNode() {
    if (!state.dialogue) return null;
    if (state.dialogue.npc === 'mira') {
      var thought = window.LH_DIALOGUE.MIRA_THOUGHTS[state.dialogue.node];
      if (!thought) return null;
      return { speaker: 'Mira', text: thought, options: [{ label: '(Continue)', next: null }] };
    }
    var tree = window.LH_DIALOGUE[state.dialogue.npc === 'bram' ? 'BRAM' : state.dialogue.npc === 'pip' ? 'PIP' : 'GHOST'];
    return tree[state.dialogue.node] || null;
  }

  function chooseDialogueOption(index) {
    var node = dialogueNode();
    if (!node || !node.options || index < 0 || index >= node.options.length) return false;
    var opt = node.options[index];
    if (opt.effect === 'pipDeal') {
      state.flags.pipDeal = true;
      logJournal('Pip will trade the crank for a feather from his nest.');
    }
    if (opt.effect === 'pipTraded') {
      takeItem('feather');
      giveItem('crank');
      state.flags.crankGot = true;
      say('Pip snatches the feather and drops the Music-Box Crank into your hands. "A bargain kept!" he squawks.');
      logJournal('Traded the feather to Pip for the Music-Box Crank.');
    }
    advance(5);
    if (opt.next) {
      state.dialogue.node = opt.next;
      var n = dialogueNode();
      if (n) say(n.speaker + ': ' + n.text);
    } else {
      state.dialogue = null;
    }
    return true;
  }

  function closeDialogue() {
    state.dialogue = null;
  }

  // Using an item on a character (only Pip trades).
  function useItemOnCharacter(itemId, charId) {
    if (charId === 'pip' && itemId === 'feather') {
      openDialogue('pip', 'traded');
      return 'trade';
    }
    if (charId === 'pip') {
      say('Pip eyes the ' + (C.ITEMS[itemId] ? C.ITEMS[itemId].label : itemId) + ' and shakes his head. "Feathers, two-legs. FEATHERS."');
      return 'wrong';
    }
    say('That is not for ' + charId + '.');
    return 'wrong';
  }

  // The current puzzle, 0..6, or 7 when the lamp is lit.
  function stage() {
    var f = state.flags;
    if (f.lampLit) return 7;
    if (!f.doorUnlocked) return 0;
    if (!f.lanternLit) return 1;
    if (!f.winchFixed) return 2;
    if (!f.lensClean) return 3;
    if (!f.caveEntered) return 4;
    if (!f.crankGot) return 5;
    return 6;
  }

  var HINTS = [
    ['Something in the cottage hides the key. Keepers hide things under things.', 'Lift the rug by the door — the mat. The Brass Key is under it.', 'Click the mat, take the Brass Key, then use the key on the lighthouse door.'],
    ['The stair is dark without light. Something in the cottage burns.', 'Take the lantern from its hook, fill the oil can at the barrel, then light it at the hearth.', 'Lantern hook gives the lantern; oil barrel fills the Oil Can; click the lantern hook again with oil to light it.'],
    ['The winch is broken in two ways. Both spares are close by.', 'The gear box holds a cogwheel; the winch peg holds a spare rope.', 'Use the Cogwheel on the winch, then the Rope on the winch. The housing will rise.'],
    ['Salt clouds the great lens. A cloth alone is not enough.', 'The cloth needs rainwater — the tide pool hollow in the cave holds sweet water.', 'Dip the Lens Cloth in the tide pool, then use the damp cloth on the lens.'],
    ['The cave mouth is under water until the tide goes out.', 'Read the Tide Chart, then turn the clock face to hurry the hours.', 'Take the chart from the chart table, click the clock face until the dial says low tide, then walk down to the cave.'],
    ['A gull stole the crank. Gulls trade, they do not give.', 'Pip wants one of his own feathers. The feather is in his nest.', 'Take the Gull Feather from the nest, then use the feather on Pip. He will hand over the crank.'],
    ['Everything is ready except the waking of the clockwork.', 'The crank fits the socket in the Lamp Room — but only once lantern, lens and winch are done.', 'Use the Music-Box Crank on the clockwork socket, then light the lamp housing.'],
  ];

  function hint() {
    var s = stage();
    if (s >= 7) return 'The lamp is lit. Dawn is yours, keeper.';
    var tier = Math.min(state.hintsUsed, 2);
    state.hintsUsed++;
    return 'Hint — ' + HINTS[s][tier];
  }

  // A short hash of the meaningful state, for the determinism gate.
  function stateHash() {
    var core = {
      room: state.room, minutes: state.minutes, gears: state.gears,
      inv: state.inventory.slice().sort(), flags: state.flags, ending: state.ending,
    };
    return window.LH_RANDOM.hashString(JSON.stringify(core)).toString(16);
  }

  window.LH_WORLD = {
    HOTSPOTS: HOTSPOTS, CHARACTERS: CHARACTERS,
    newGame: newGame, reset: reset,
    get state() { return state; },
    hasItem: hasItem, giveItem: giveItem, takeItem: takeItem,
    logJournal: logJournal, say: say, advance: advance,
    tideLevel: tideLevel, tideLow: tideLow, timeToDawn: timeToDawn,
    collectGear: collectGear, hotspotsFor: hotspotsFor, charactersFor: charactersFor,
    hotspotById: hotspotById, examineHotspot: examineHotspot, useItemOn: useItemOn,
    useItemOnCharacter: useItemOnCharacter, lightLamp: lightLamp, goRoom: goRoom,
    openDialogue: openDialogue, dialogueNode: dialogueNode,
    chooseDialogueOption: chooseDialogueOption, closeDialogue: closeDialogue,
    stage: stage, hint: hint, stateHash: stateHash,
  };
})();

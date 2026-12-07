// The Clockwork Lighthouse — input.js
// One job: turning pointer and keyboard into world actions. Mouse: click a
// hotspot to examine it, click an inventory item then a hotspot to use it.
// Keyboard: Tab / arrows move a focus ring, Enter uses, 1-3 answer dialogue,
// I describes the selected item, H hints, J journals, Esc pauses.
// Everything here calls the world; nothing here owns game rules.

(function () {
  'use strict';

  var C = window.LH_CONFIG;
  var W = window.LH_WORLD;
  var A = window.LH_AUDIO;

  var hover = null; // {kind:'hotspot'|'character'|'exit'|'item'|'button', id, index}
  var focusables = []; // rebuilt per room: {kind, id, index}
  var focusPos = 0;

  function canvasPos(canvas, evt) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - r.left) * (C.CFG.WIDTH / r.width),
      y: (evt.clientY - r.top) * (C.CFG.HEIGHT / r.height),
    };
  }

  function inBox(p, x, y, w, h) {
    return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
  }

  function rebuildFocusables() {
    var st = W.state;
    focusables = [];
    var hs = W.hotspotsFor(st.room);
    for (var i = 0; i < hs.length; i++) focusables.push({ kind: 'hotspot', id: hs[i].id, index: i });
    var cs = W.charactersFor(st.room);
    for (var j = 0; j < cs.length; j++) focusables.push({ kind: 'character', id: cs[j].id, index: j });
    var ex = C.EXITS[st.room] || [];
    for (var k = 0; k < ex.length; k++) focusables.push({ kind: 'exit', id: ex[k].to, index: k });
    if (focusPos >= focusables.length) focusPos = 0;
    syncFocusState();
  }

  function syncFocusState() {
    var st = W.state;
    var f = focusables[focusPos];
    st.focusIndex = f && f.kind === 'hotspot' ? f.index : -1;
    st.focusTarget = f ? f.kind : null;
  }

  // Inventory slot geometry, shared with the renderer.
  function itemSlotRect(i) {
    return { x: 130 + i * 118, y: C.CFG.HEIGHT - C.CFG.INV_H + 10, w: 58, h: 58 };
  }

  function hitInventory(p) {
    var st = W.state;
    for (var i = 0; i < st.inventory.length; i++) {
      var r = itemSlotRect(i);
      if (inBox(p, r.x, r.y, r.w, r.h)) return st.inventory[i];
    }
    return null;
  }

  function hitButton(p) {
    var y = C.CFG.HEIGHT - C.CFG.INV_H + 14;
    if (inBox(p, 1060, y, 90, 48)) return 'hint';
    if (inBox(p, 1160, y, 100, 48)) return 'journal';
    return null;
  }

  function hitDialogueOption(p, ctx) {
    var st = W.state;
    if (!st.dialogue) return -1;
    var node = W.dialogueNode();
    if (!node || !node.options || node.options.length === 0) return -1;
    var bw = 860;
    var bx = (C.CFG.WIDTH - bw) / 2;
    var by = 480;
    if (p.y < by + 100 || p.y > by + 132 || p.x < bx + 24 || p.x > bx + bw - 24) return -1;
    ctx.font = 'italic 17px Georgia, serif';
    var x = bx + 24;
    for (var i = 0; i < node.options.length; i++) {
      var label = (i + 1) + '. ' + node.options[i].label;
      var w = ctx.measureText(label).width;
      if (p.x >= x && p.x <= x + w) return i;
      x += w + ctx.measureText('    ').width;
    }
    return -1;
  }

  function activateHotspot(id) {
    var st = W.state;
    A.playClick();
    if (st.selectedItem) {
      var res = W.useItemOn(st.selectedItem, id);
      if (res === 'wrong') A.playClick();
      else if (res === 'unlock' || res === 'lit' || res === 'winch' || res === 'clean' || res === 'wound' || res === 'lamp') A.playChime();
      st.selectedItem = null;
    } else {
      var out = W.examineHotspot(id);
      if (out === 'key' || out === 'cogwheel' || out === 'chart' || out === 'lantern' || out === 'gear' || out === 'feather' || out === 'clean' || out === 'lit' || out === 'winch' || out === 'wound' || out === 'lamp') A.playChime();
      if (id === 'ghostbell') A.playBell();
      if (out === 'lamp') A.playFanfare();
    }
  }

  function activateCharacter(id) {
    var st = W.state;
    A.playClick();
    if (st.selectedItem) {
      var res = W.useItemOnCharacter(st.selectedItem, id);
      if (res === 'trade') A.playGull();
      st.selectedItem = null;
    } else {
      W.openDialogue(id);
      if (id === 'pip') A.playGull();
    }
  }

  function activateExit(to) {
    A.playClick();
    W.goRoom(to);
    rebuildFocusables();
  }

  function handleClick(canvas, evt) {
    var st = W.state;
    var p = canvasPos(canvas, evt);
    var ctx = canvas.getContext('2d');
    A.unlock();
    if (st.paused) {
      st.paused = false;
      return;
    }
    // Dialogue options first: a click inside the dialogue box answers.
    var opt = hitDialogueOption(p, ctx);
    if (opt >= 0) {
      A.playClick();
      W.chooseDialogueOption(opt);
      return;
    }
    if (st.dialogue) {
      // Clicking the dialogue box anywhere else picks the first option.
      var bw = 860;
      if (p.x > (C.CFG.WIDTH - bw) / 2 && p.x < (C.CFG.WIDTH + bw) / 2 && p.y > 480 && p.y < 618) {
        W.chooseDialogueOption(0);
        return;
      }
    }
    var btn = hitButton(p);
    if (btn === 'hint') {
      A.playClick();
      W.say(W.hint());
      return;
    }
    if (btn === 'journal') {
      A.playClick();
      st.journalOpen = !st.journalOpen;
      return;
    }
    var item = hitInventory(p);
    if (item) {
      A.playClick();
      st.selectedItem = st.selectedItem === item ? null : item;
      if (st.selectedItem) W.say('Selected: ' + C.ITEMS[item].label + ' — now click something in the scene to use it.');
      return;
    }
    // Characters, then hotspots, then exits.
    var chars = W.charactersFor(st.room);
    for (var i = 0; i < chars.length; i++) {
      if (inBox(p, chars[i].x, chars[i].y, chars[i].w, chars[i].h)) {
        activateCharacter(chars[i].id);
        return;
      }
    }
    var hs = W.hotspotsFor(st.room);
    for (var j = 0; j < hs.length; j++) {
      if (inBox(p, hs[j].x, hs[j].y, hs[j].w, hs[j].h)) {
        activateHotspot(hs[j].id);
        return;
      }
    }
    var exits = C.EXITS[st.room] || [];
    for (var k = 0; k < exits.length; k++) {
      if (inBox(p, exits[k].x - 22, exits[k].y - 22, 44, 44)) {
        activateExit(exits[k].to);
        return;
      }
    }
  }

  function handleHover(canvas, evt) {
    var p = canvasPos(canvas, evt);
    var st = W.state;
    hover = null;
    var hs = W.hotspotsFor(st.room);
    for (var j = 0; j < hs.length; j++) {
      if (inBox(p, hs[j].x, hs[j].y, hs[j].w, hs[j].h)) { hover = { kind: 'hotspot', id: hs[j].id }; return; }
    }
    var chars = W.charactersFor(st.room);
    for (var i = 0; i < chars.length; i++) {
      if (inBox(p, chars[i].x, chars[i].y, chars[i].w, chars[i].h)) { hover = { kind: 'character', id: chars[i].id }; return; }
    }
    var item = hitInventory(p);
    if (item) { hover = { kind: 'item', id: item }; return; }
  }

  function activateFocused() {
    var f = focusables[focusPos];
    if (!f) return;
    if (f.kind === 'hotspot') activateHotspot(f.id);
    else if (f.kind === 'character') activateCharacter(f.id);
    else if (f.kind === 'exit') activateExit(f.id);
    rebuildFocusables();
  }

  function handleKey(evt) {
    var st = W.state;
    A.unlock();
    var k = evt.key;
    if (k === 'Escape') {
      if (st.journalOpen) st.journalOpen = false;
      else if (st.dialogue) W.closeDialogue();
      else st.paused = !st.paused;
      evt.preventDefault();
      return;
    }
    if (st.paused) return;
    if (k === 'j' || k === 'J') { st.journalOpen = !st.journalOpen; return; }
    if (k === 'h' || k === 'H') { W.say(W.hint()); return; }
    if (k === 'i' || k === 'I') {
      if (st.selectedItem) {
        var it = C.ITEMS[st.selectedItem];
        W.say(it.label + ' — ' + (st.selectedItem === 'oilcan' ? (st.flags.oilFilled ? 'full of lamp oil.' : 'empty. Fill it at the oil barrel.') : st.selectedItem === 'cloth' ? (st.flags.clothWet ? 'damp with rainwater. Ready for the lens.' : 'dry. It needs rainwater first.') : 'a keeper\'s tool. Click something in the scene to use it.'));
      } else {
        W.say('Inventory: click an item to select it, then click something in the scene.');
      }
      return;
    }
    if (st.dialogue) {
      var n = parseInt(k, 10);
      if (n >= 1 && n <= 3) { W.chooseDialogueOption(n - 1); return; }
      if (k === 'Enter') { W.chooseDialogueOption(0); return; }
      return;
    }
    if (k === 'Tab' || k === 'ArrowRight' || k === 'ArrowDown') {
      focusPos = (focusPos + 1) % Math.max(focusables.length, 1);
      syncFocusState();
      evt.preventDefault();
      return;
    }
    if (k === 'ArrowLeft' || k === 'ArrowUp') {
      focusPos = (focusPos - 1 + focusables.length) % Math.max(focusables.length, 1);
      syncFocusState();
      evt.preventDefault();
      return;
    }
    if (k === 'Enter' || k === ' ') {
      activateFocused();
      evt.preventDefault();
      return;
    }
  }

  // --- scripted self-test (?autotest=bright|secret) ------------------------
  // Plays the whole game through the same functions a player uses, and
  // reports every puzzle transition in window.__testResult. The browser's
  // virtual time budget fast-forwards the waits, so this runs headless.

  function sleep(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function step(name, fn) {
    var before = W.stateHash();
    var res = fn();
    return { name: name, result: res, hashChanged: W.stateHash() !== before, flags: JSON.parse(JSON.stringify(W.state.flags)), gears: W.state.gears, room: W.state.room, inv: W.state.inventory.slice() };
  }

  function clickHotspot(id) {
    var st = W.state;
    if (st.selectedItem) return W.useItemOn(st.selectedItem, id);
    return W.examineHotspot(id);
  }

  function useItem(item, hotspot) {
    W.state.selectedItem = item;
    var res = W.useItemOn(item, hotspot);
    W.state.selectedItem = null;
    return res;
  }

  async function runSelfTest(mode) {
    var steps = [];
    var ok = true;
    var fail = function (name, cond) {
      if (!cond) { ok = false; steps.push({ name: name, result: 'FAIL', flags: JSON.parse(JSON.stringify(W.state.flags)), gears: W.state.gears, room: W.state.room, inv: W.state.inventory.slice() }); }
    };
    try {
      W.reset(1);
      steps.push(step('1 mat gives Brass Key', function () { return clickHotspot('mat'); }));
      fail('key in inventory', W.hasItem('brasskey'));
      steps.push(step('2 key unlocks door', function () { return useItem('brasskey', 'door'); }));
      fail('door unlocked', W.state.flags.doorUnlocked);
      steps.push(step('3 walk through door to base', function () { return clickHotspot('door'); }));
      fail('room is base', W.state.room === 'base');
      steps.push(step('4 fill Oil Can at barrel', function () { return clickHotspot('oilbarrel'); }));
      fail('oil filled', W.state.flags.oilFilled);
      steps.push(step('5 brass gear behind barrel', function () { return clickHotspot('oilbarrel'); }));
      fail('gears 1', W.state.gears === 1);
      steps.push(step('6 back to cottage', function () { return W.goRoom('cottage'); }));
      steps.push(step('7 take Storm Lantern', function () { return clickHotspot('lanternhook'); }));
      fail('lantern in inventory', W.hasItem('lantern'));
      steps.push(step('8 light the lantern', function () { return clickHotspot('lanternhook'); }));
      fail('lantern lit', W.state.flags.lanternLit);
      steps.push(step('9 take Tide Chart', function () { return clickHotspot('charttable'); }));
      fail('chart in inventory', W.hasItem('tidechart'));
      steps.push(step('10 gear box gives Cogwheel + gear', function () { return clickHotspot('gearbox'); }));
      fail('cogwheel in inventory', W.hasItem('cogwheel'));
      fail('gears 2', W.state.gears === 2);
      steps.push(step('11 to base, take Rope from winch', function () { W.goRoom('base'); return clickHotspot('winch'); }));
      fail('rope in inventory', W.hasItem('rope'));
      steps.push(step('12 install Cogwheel on winch', function () { return useItem('cogwheel', 'winch'); }));
      fail('cog installed', W.state.flags.cogInstalled);
      steps.push(step('13 install Rope, winch fixed', function () { return useItem('rope', 'winch'); }));
      fail('winch fixed', W.state.flags.winchFixed);
      steps.push(step('14 to cliff, take Feather + gear', function () { W.goRoom('cliff'); return clickHotspot('gullnest'); }));
      fail('feather in inventory', W.hasItem('feather'));
      fail('gears 3', W.state.gears === 3);
      steps.push(step('15 trade feather to Pip', function () { W.useItemOnCharacter('feather', 'pip'); return W.chooseDialogueOption(0); }));
      fail('crank in inventory', W.hasItem('crank'));
      steps.push(step('16 wait for low tide (level 5)', function () {
        var n = 0;
        while (W.tideLevel() !== 5 && n < 10) { clickHotspot('clockface'); n++; }
        return 'tide=' + W.tideLevel() + ' after ' + n + ' waits';
      }));
      fail('tide is low', W.tideLow());
      steps.push(step('17 enter the Tide Cave', function () { W.goRoom('cliff'); return W.goRoom('cave'); }));
      fail('room is cave', W.state.room === 'cave');
      fail('cave entered', W.state.flags.caveEntered);
      steps.push(step('18 tide pool: gear + wet cloth', function () { return clickHotspot('tidepool'); }));
      fail('gears 4', W.state.gears === 4);
      fail('cloth wet', W.state.flags.clothWet);
      if (mode === 'secret') {
        steps.push(step('19 ring the ghost bell', function () { return clickHotspot('ghostbell'); }));
        fail('bell rung', W.state.flags.bellRung);
      }
      steps.push(step('20 to lamp room, clean lens', function () { W.goRoom('cliff'); W.goRoom('base'); W.goRoom('lamp'); return useItem('cloth', 'lens'); }));
      fail('lens clean', W.state.flags.lensClean);
      steps.push(step('21 gear behind lamp housing', function () { return clickHotspot('lamphousing'); }));
      fail('gears 5', W.state.gears === 5);
      steps.push(step('22 wind the clockwork', function () { return useItem('crank', 'crank'); }));
      fail('clock wound', W.state.flags.clockWound);
      steps.push(step('23 light the great lamp', function () { return clickHotspot('lamphousing'); }));
      fail('lamp lit', W.state.flags.lampLit);
      var want = mode === 'secret' ? 'secret' : 'bright';
      fail('ending is ' + want, W.state.ending === want);
    } catch (err) {
      ok = false;
      steps.push({ name: 'exception: ' + (err && err.message), result: 'FAIL', flags: {}, gears: W.state.gears, room: W.state.room, inv: [] });
    }
    window.__testResult = { ok: ok, mode: mode, ending: W.state.ending, gears: W.state.gears, steps: steps, hash: W.stateHash(), moves: W.state.moves, minutes: W.state.minutes };
    document.title = 'TEST ' + (ok ? 'PASS' : 'FAIL') + ' ending=' + W.state.ending + ' gears=' + W.state.gears;
    return window.__testResult;
  }

  function maybeSelfTest() {
    var q = new URLSearchParams(window.location.search);
    var mode = q.get('autotest');
    if (!mode) return;
    window.setTimeout(function () { runSelfTest(mode === 'secret' ? 'secret' : 'bright'); }, 50);
  }

  window.LH_INPUT = {
    handleClick: handleClick, handleHover: handleHover, handleKey: handleKey,
    rebuildFocusables: rebuildFocusables, get hover() { return hover; },
    runSelfTest: runSelfTest, maybeSelfTest: maybeSelfTest,
  };
})();

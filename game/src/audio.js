// The Clockwork Lighthouse — audio.js
// One job: every sound, synthesised live with WebAudio. No audio files, no
// network, nothing to download. The context starts on the first user gesture
// (browsers forbid sound before one), and every call is safe before that.

(function () {
  'use strict';

  var ctx = null;
  var enabled = true;
  var tickTimer = null;

  function ensureCtx() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // Unlock audio on the first pointer or key gesture.
  function unlock() {
    var c = ensureCtx();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone(freq, dur, type, gain, when, slideTo) {
    var c = ensureCtx();
    if (!c || !enabled) return;
    var t0 = c.currentTime + (when || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // A short wooden click for hotspot presses.
  function playClick() {
    tone(660, 0.07, 'triangle', 0.10);
    tone(330, 0.05, 'square', 0.04, 0.01);
  }

  // A warm two-note chime for picking something up.
  function playChime() {
    tone(523.25, 0.35, 'sine', 0.12);
    tone(783.99, 0.5, 'sine', 0.10, 0.09);
  }

  // A gull cry: a fast downward sweep, twice.
  function playGull() {
    tone(1400, 0.16, 'sawtooth', 0.05, 0, 700);
    tone(1500, 0.14, 'sawtooth', 0.045, 0.18, 750);
  }

  // One clockwork tick.
  function playTick() {
    tone(1200, 0.03, 'square', 0.05);
  }

  // The ghost bell: a low strike with a long shimmer.
  function playBell() {
    tone(196, 1.6, 'sine', 0.16);
    tone(294, 1.2, 'sine', 0.07, 0.02);
    tone(392, 0.9, 'sine', 0.05, 0.03);
  }

  // The lamp lighting: a rising warm swell.
  function playFanfare() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.5, 'sine', 0.11, i * 0.11);
  }

  // A soft clockwork tick loop while the clockwork is winding.
  function startTicking() {
    if (tickTimer !== null) return;
    tickTimer = window.setInterval(function () { playTick(); }, 500);
  }

  function stopTicking() {
    if (tickTimer !== null) {
      window.clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  function setEnabled(on) {
    enabled = !!on;
    if (!enabled) stopTicking();
  }

  window.LH_AUDIO = {
    unlock: unlock,
    playClick: playClick,
    playChime: playChime,
    playGull: playGull,
    playTick: playTick,
    playBell: playBell,
    playFanfare: playFanfare,
    startTicking: startTicking,
    stopTicking: stopTicking,
    setEnabled: setEnabled,
  };
})();

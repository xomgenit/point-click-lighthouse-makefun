// The Clockwork Lighthouse — random.js
// One job: deterministic randomness. Every decorative wobble in the painting
// (stars, wave crests, gull bob) comes from a seeded generator, so the same
// seed always paints the same scene and the same screenshot bytes.

(function () {
  'use strict';

  // mulberry32: a small, fast, well-behaved seeded generator.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // A fresh generator for one paint pass: same seed, same sequence, every frame.
  function rngFor(seed, salt) {
    return mulberry32((seed * 2654435761 + salt * 40503) >>> 0);
  }

  // A stable hash of a string, for naming things deterministically.
  function hashString(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  window.LH_RANDOM = { mulberry32: mulberry32, rngFor: rngFor, hashString: hashString };

  // Pick helpers that stay deterministic: they only ever read the generator.
  function range(rng, lo, hi) {
    return lo + rng() * (hi - lo);
  }

  function pick(rng, list) {
    return list[Math.floor(rng() * list.length)];
  }

  function jitter(rng, amount) {
    return (rng() - 0.5) * 2 * amount;
  }

  window.LH_RANDOM.range = range;
  window.LH_RANDOM.pick = pick;
  window.LH_RANDOM.jitter = jitter;
})();


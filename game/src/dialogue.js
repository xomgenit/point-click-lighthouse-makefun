// The Clockwork Lighthouse — dialogue.js
// One job: every spoken line. Three characters with choice-based trees.
// Bram remembers what Mira has done: his greeting changes after the door
// is unlocked, after the winch is fixed, and after the lamp is lit.
// Nodes: { speaker, text, options: [{label, next, effect}] }.
// `effect` names a world flag the dialogue may set; the world applies it.

(function () {
  'use strict';

  var BRAM = {
    start: {
      speaker: 'Old Bram',
      text: 'Mira, lass — the great lamp died at dusk, and the dawn fleet sails in six hours. No light, no fleet. The whole island is counting on us.',
      options: [
        { label: '"Where do I start, Bram?"', next: 'start2' },
        { label: '"What broke, exactly?"', next: 'broke' },
        { label: '"Tell me about the lighthouse."', next: 'story' },
      ],
    },
    start2: {
      speaker: 'Old Bram',
      text: 'The key to the lighthouse door is under the mat, where it always was. Then light your storm lantern — the stair is black as pitch without it.',
      options: [
        { label: '"Under the mat. Got it."', next: 'start3' },
        { label: '"What about the winch?"', next: 'winch' },
      ],
    },
    start3: {
      speaker: 'Old Bram',
      text: 'And Mira — check the chart table before you go. The tide decides when the cave will let you in, and the cave keeps what the storm took.',
      options: [
        { label: '"I will. Wish me luck."', next: 'bye' },
        { label: '"What did the storm take?"', next: 'storm' },
      ],
    },
    broke: {
      speaker: 'Old Bram',
      text: 'Three things, lass. The winch that lifts the lamp housing lost its cogwheel. The great lens is filthy with salt. And the clockwork that turns it all has wound down to nothing.',
      options: [
        { label: '"A cogwheel, a clean lens, a wound clock."', next: 'start2' },
        { label: '"Where is the spare cogwheel?"', next: 'cog' },
      ],
    },
    cog: {
      speaker: 'Old Bram',
      text: 'In the gear box by the door — I keep the spares there. Take the rope off the winch peg too; you will need it to haul the housing up.',
      options: [{ label: '"Gear box by the door."', next: 'start2' }],
    },
    winch: {
      speaker: 'Old Bram',
      text: 'The winch hauls the lamp housing up to the lens. No cogwheel, no rope, no lift — and no light, no matter how clean that lens is.',
      options: [{ label: '"Cogwheel and rope. Understood."', next: 'start2' }],
    },
    storm: {
      speaker: 'Old Bram',
      text: 'The storm took the music-box crank — the one that winds the clockwork. A gull carried it off to the cliff nest, the thieving feathered rascal. Pip knows where it is.',
      options: [{ label: '"A gull stole the crank?"', next: 'pip' }],
    },
    pip: {
      speaker: 'Old Bram',
      text: 'Pip loves shiny things and trades fair, mind. Offer him a feather from his own nest and he will talk. Gulls cannot resist a bargain.',
      options: [{ label: '"A feather for a crank. Fair trade."', next: 'bye' }],
    },
    story: {
      speaker: 'Old Bram',
      text: 'This lighthouse has stood a hundred years, and every keeper before us kept the light. The lamp is clockwork, not magic — brass, oil, glass and patience.',
      options: [
        { label: '"Brass, oil, glass and patience."', next: 'start2' },
        { label: '"Who built the clockwork?"', next: 'builder' },
      ],
    },
    builder: {
      speaker: 'Old Bram',
      text: 'Old Anselm, the first keeper. He hid five brass gears around the island — said a keeper who finds them all would see the star-chart the lamp keeps. I never believed him. Mostly.',
      options: [{ label: '"Five brass gears… I will look."', next: 'bye' }],
    },
    bye: {
      speaker: 'Old Bram',
      text: 'Go on, then. Mind the tide, mind the gull, and mind the clock. Six hours, Mira. Make them count.',
      options: [{ label: '(Leave)', next: null }],
    },
    doorOpen: {
      speaker: 'Old Bram',
      text: 'You got the door open — good. Now the lantern, the winch, the lens. One thing at a time, and do not rush the clockwork. It hates rushing.',
      options: [{ label: '"Lantern, winch, lens."', next: null }],
    },
    winchDone: {
      speaker: 'Old Bram',
      text: 'The winch turns again — I can hear it from here, smooth as a song. The housing will rise when the clockwork wakes. You are nearly there, lass.',
      options: [{ label: '"Nearly there."', next: null }],
    },
    lit: {
      speaker: 'Old Bram',
      text: 'The light! Mira, look at it — the whole sea is gold. You did it, apprentice keeper. You truly did it.',
      options: [{ label: '(Smile)', next: null }],
    },
  };

  window.LH_DIALOGUE = { BRAM: BRAM };

  var PIP = {
    start: {
      speaker: 'Pip the Gull',
      text: 'SQUAWK! A human! On MY cliff! What do you want, two-legs? Make it quick — the wind is perfect today.',
      options: [
        { label: '"Have you seen a brass crank?"', next: 'crank' },
        { label: '"Nice nest you have here."', next: 'nest' },
        { label: '"I just need to pass."', next: 'pass' },
      ],
    },
    crank: {
      speaker: 'Pip the Gull',
      text: 'A crank? Shiny, brassy, sings when you turn it? Oh, THAT. I found it fair and square in the storm. It is mine now. Mine!',
      options: [
        { label: '"Will you trade for it?"', next: 'trade' },
        { label: '"It belongs to the lighthouse."', next: 'mine' },
      ],
    },
    mine: {
      speaker: 'Pip the Gull',
      text: 'Finders keepers, two-legs! That is gull law, and gull law is the only law on this cliff. Unless… you have something shinier to trade.',
      options: [{ label: '"What would you trade for?"', next: 'trade' }],
    },
    trade: {
      speaker: 'Pip the Gull',
      text: 'A feather. One of MY OWN fine white feathers, from my nest — a gull can never have too many of his own feathers. Bring me one and the crank is yours.',
      options: [
        { label: '"A feather for the crank. Deal."', next: 'deal' },
        { label: '"You drive a hard bargain."', next: 'deal' },
      ],
    },
    deal: {
      speaker: 'Pip the Gull',
      text: 'Deal! A feather for the crank, beak-shake on it. The feather is in my nest — take one, gently! Then we trade, quick, before I change my mind.',
      options: [{ label: '(Take a feather from the nest)', next: null, effect: 'pipDeal' }],
    },
    nest: {
      speaker: 'Pip the Gull',
      text: 'Of course it is nice! Best nest on the island. Driftwood, seaweed, one stolen brass gear — wait, you heard nothing. NOTHING.',
      options: [{ label: '"A brass gear, you say?"', next: 'gear' }],
    },
    gear: {
      speaker: 'Pip the Gull',
      text: 'Fine, fine — take the gear, I have three more hidden. But the crank stays mine until you bring me a feather. Gull law!',
      options: [{ label: '"The crank, then. A feather it is."', next: 'trade' }],
    },
    pass: {
      speaker: 'Pip the Gull',
      text: 'Pass? PASS? The cliff is mine, the wind is mine, the nest is mine. But… you look like you are in a hurry. A hurry I can respect. Mind the tide below.',
      options: [{ label: '"Thank you, Pip."', next: null }],
    },
    traded: {
      speaker: 'Pip the Gull',
      text: 'A feather! MY feather! Oh, it is a beauty. Here — the crank, as promised. Wind that old lighthouse well, two-legs. Pip the Gull always keeps a bargain!',
      options: [{ label: '(Take the crank)', next: null, effect: 'pipTraded' }],
    },
    after: {
      speaker: 'Pip the Gull',
      text: 'The feather is magnificent, is it not? Preened it twice already. Go on, two-legs — wind that clockwork before the wind changes!',
      options: [{ label: '"Thank you, Pip."', next: null }],
    },
  };

  var GHOST = {
    start: {
      speaker: 'The Tide Ghost',
      text: '…who walks my cave? Ah — a keeper. I was a keeper once, before the sea took my ship and my name. The tide keeps me here.',
      options: [
        { label: '"Who are you?"', next: 'who' },
        { label: '"What do you guard here?"', next: 'guard' },
        { label: '"Can you help me light the lamp?"', next: 'help' },
      ],
    },
    who: {
      speaker: 'The Tide Ghost',
      text: 'I am Anselm — the first keeper, who built the clockwork. I hid five brass gears around the island. Find them all, ring my bell, and the lamp will show you the star-chart.',
      options: [
        { label: '"Five gears and your bell."', next: 'guard' },
        { label: '"Why do you stay?"', next: 'stay' },
      ],
    },
    guard: {
      speaker: 'The Tide Ghost',
      text: 'I guard the last gear, here in the pool, and the bell that wakes the star-chart. The bell has not rung in a hundred years. Ring it, keeper, when the gears are found.',
      options: [{ label: '"I will ring it."', next: 'help' }],
    },
    stay: {
      speaker: 'The Tide Ghost',
      text: 'I stay because the light must never die, and someone must remember the keepers. You remember, now. That is enough — for a ghost, it is everything.',
      options: [{ label: '"I will remember."', next: 'help' }],
    },
    help: {
      speaker: 'The Tide Ghost',
      text: 'Then listen: the lens must be clean, the winch must turn, your lantern must burn. Wind the clockwork with the crank, and the lamp will answer. Go — dawn is coming.',
      options: [{ label: '(Leave)', next: null }],
    },
    bell: {
      speaker: 'The Tide Ghost',
      text: 'The bell! A hundred years, and it rings again… The gears, the bell, the light — you have done what I could not. Thank you, keeper.',
      options: [{ label: '(Bow)', next: null }],
    },
  };

  // Mira's own thought lines: the dialogue box also speaks for her, so every
  // screenshot can show a dialogue line even when no NPC is near.
  var MIRA_THOUGHTS = {
    intro: 'Mira: The lamp died at dusk, and the dawn fleet arrives in six hours. I have to relight it — alone, if I must.',
    lens: 'Mira: The great lens is filthy with salt. My cloth is damp with rainwater now — one good wipe should do it.',
    winch: 'Mira: The winch needs its cogwheel back, and a rope to haul the housing. Bram keeps spares in the gear box.',
    tide: 'Mira: The tide dial says the cave opens only at low tide. The clock face can hurry the hours along.',
    lamp: 'Mira: The lamp housing is raised and the lens is clean. Wind the clockwork — then light the lamp.',
  };

  window.LH_DIALOGUE.PIP = PIP;
  window.LH_DIALOGUE.GHOST = GHOST;
  window.LH_DIALOGUE.MIRA_THOUGHTS = MIRA_THOUGHTS;
})();


// The seven chapters of Mission: Starlight. Each is an async storybook script:
// build the diorama, talk, explore, sneak in the learning, win the shard.
import * as THREE from 'three';
import { PlanetScene } from './planetScene.js';
import { craterHop, collectParts, iceDrill, cometTag, RingSurfScene, blinkComparison, shardPickup, animate } from './minigames.js';
import { makeBolt, makeAlien, makeLuma, makeRock, makeCrystal, makeTextSprite, makeGlowSprite } from '../world/builders.js';
import * as ui from '../ui/ui.js';
import { pickMath, pickScience, pickReading } from '../edu/engine.js';
import { loadSave, save } from '../save.js';
import { sfx } from '../audio.js';

/* ---------- shared bits ---------- */

async function askScience(topic, opts = {}) {
  return ui.askQuestion(pickScience(topic), { contextLabel: opts.label || "BOLT'S DATABANK CHECK", icon: opts.icon || '🔭', gauge: opts.gauge });
}

async function askMath(skill, opts = {}) {
  return ui.askQuestion(pickMath(skill), { contextLabel: opts.label || 'SHIP COMPUTER', icon: opts.icon || '🧮', gauge: opts.gauge });
}

async function askReadingSet(chapterTag, howMany, opts = {}) {
  const set = pickReading(chapterTag);
  const qs = set.questions.slice(0, howMany);
  for (const q of qs) {
    await ui.askQuestion(q, { contextLabel: opts.label || 'READ THE MESSAGE', icon: '📜' });
  }
}

function scatterRocks(scene, n, color, spread = 20) {
  for (let i = 0; i < n; i++) {
    const r = makeRock(0.4 + Math.random() * 1.1, color);
    const a = Math.random() * Math.PI * 2;
    const d = 8 + Math.random() * spread;
    scene.place(r, Math.cos(a) * d, Math.sin(a) * d * 0.7 - 2);
  }
}

async function openScene(game, key) {
  const scene = new PlanetScene(game, key);
  game.setScene(scene);
  await ui.fade(false);
  return scene;
}

async function closeScene(game, scene) {
  await ui.fade(true);
  scene.dispose();
}

/* ============================================================
   CHAPTER 1 — THE MOON (tutorial)
============================================================ */
export async function chapterMoon(game) {
  const scene = await openScene(game, 'moon');
  scatterRocks(scene, 10, 0x8a8a96);

  const bolt = scene.place(makeBolt(), -3, 2, { id: 'bolt', ry: 0.6 });
  const note = new THREE.Group();
  const paper = makeTextSprite('📜', { size: 80 });
  paper.position.y = 1;
  note.add(paper);
  note.userData.bobs = true;
  scene.place(note, -6, -4, { id: 'note' });

  await ui.dialogue([
    { who: 'bolt', text: 'We made it, Cadet! My sensors picked up a strange sparkly crash right here on the Moon.' },
    { who: 'bolt', text: 'Tap anywhere on the ground to walk. Try it! Then come find me — I have a yellow ! over my head.' }
  ]);

  await scene.waitInteract('bolt');
  await ui.dialogue([
    { who: 'bolt', text: 'Nice moonwalking! Remember: the Moon has weaker gravity, so you bounce like a kangaroo here.' },
    { who: 'bolt', text: 'Look — something is glowing over there by that old piece of paper. Go check it out!' }
  ]);

  await scene.waitInteract('note');
  await ui.dialogue([
    { who: 'note', text: 'It\'s a note, scribbled in stardust! Tap 🔊 anytime if you want me to read things out loud.' }
  ]);
  await askReadingSet('moon', 3, { label: 'READ THE STARDUST NOTE' });
  await ui.giveClue('c1');
  await ui.giveCard('luma');

  await ui.dialogue([
    { who: 'bolt', text: 'A baby star named Luma... shattered into SEVEN shards by a shadow planet?! This is a real space mystery!' },
    { who: 'bolt', text: 'The note says the first shard is near the tallest crater. But my crater map is scrambled!' },
    { who: 'bolt', text: 'To fix it, hop across the crater pads in counting order — 1, 2, 3... all the way to 8!' }
  ]);

  await craterHop(scene, [1, 2, 3, 4, 5, 6, 7, 8]);

  await ui.dialogue([
    { who: 'bolt', text: 'Map fixed! And look — the shard is right there, glowing like a tiny sun! Go grab it!' }
  ]);
  await shardPickup(scene);
  await ui.giveShard('the Moon');

  // Luma's spirit appears, faint
  const luma = makeLuma(0.8);
  scene.place(luma, 1.5, -1);
  await animate(800, (k) => { luma.position.y = k * 2; });
  await ui.dialogue([
    { who: 'luma', text: 'You... you found a piece of me! I\'m Luma. I was drifting past your solar system when something dark and heavy grabbed me with its gravity...' },
    { who: 'luma', text: 'I broke into seven shards. They fell on different worlds. Please... help me find them all?' },
    { who: 'player', text: 'Don\'t worry, Luma. We\'re Space Cadets. Mysteries are our favorite!' },
    { who: 'bolt', text: 'One question before we blast off — my databank got rattled in the landing. Help me check a fact?' }
  ]);
  await askScience('moon');
  await ui.giveCard('bolt');
  await ui.dialogue([
    { who: 'bolt', text: 'Databank: FIXED. Next stop: Mars! My scanner shows the second shard fell into a big red canyon there.' }
  ]);

  await closeScene(game, scene);
}

/* ============================================================
   CHAPTER 2 — MARS
============================================================ */
export async function chapterMars(game) {
  const scene = await openScene(game, 'mars');
  scatterRocks(scene, 12, 0x8f3018);

  // drifting dust
  const dustGeo = new THREE.BufferGeometry();
  const dustN = game.lowDetail ? 80 : 220;
  const pos = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) pos.set([(Math.random() - 0.5) * 50, Math.random() * 8, (Math.random() - 0.5) * 50], i * 3);
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xe0a070, size: 0.18, transparent: true, opacity: 0.7 }));
  dust.userData.update = (dt) => { dust.rotation.y += dt * 0.05; };
  scene.scene.add(dust);

  const rusty = scene.place(makeAlien('rusty'), -4, -2, { id: 'rusty', ry: 0.8 });

  await ui.dialogue([
    { who: 'bolt', text: 'Welcome to Mars, the red planet! That dust storm just ended. Wait — I\'m picking up a weak robot signal...' },
    { who: 'bolt', text: 'There! A Mars rover, half-buried in dust. Let\'s go say hello!' }
  ]);

  await scene.waitInteract('rusty');
  await ui.dialogue([
    { who: 'rusty', text: 'Bzzzt... v-v-visitors? I\'m Rusty. A dust storm knocked my solar panels right off! Without them I can\'t make power from sunlight.' },
    { who: 'rusty', text: 'My log has everything I saw before the storm... if you can read it.' }
  ]);
  await askReadingSet('mars', 3, { label: "READ RUSTY'S LOG" });
  await ui.giveClue('c2');

  await ui.dialogue([
    { who: 'rusty', text: 'So the shard fell in Sunset Canyon! I can drive you there — but first, please find my 4 solar panels. The storm scattered them!' }
  ]);

  // scatter 4 panels
  for (let i = 0; i < 4; i++) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.08, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x2a4f9c, flatShading: true, emissive: 0x10204a, emissiveIntensity: 0.6 })
    );
    panel.position.y = 0.3;
    panel.rotation.y = Math.random() * 3;
    const wrap = new THREE.Group();
    wrap.add(panel);
    const a = (i / 4) * Math.PI * 2 + 0.5;
    scene.place(wrap, Math.cos(a) * 9, Math.sin(a) * 6 - 2, { id: 'panel-' + i });
  }
  await collectParts(scene, ['panel-0', 'panel-1', 'panel-2', 'panel-3'], 'Solar panels');

  await ui.dialogue([
    { who: 'rusty', text: 'My panels! Now I need to balance my power. My battery math circuits are still dizzy — can you compute for me?' }
  ]);
  await askMath('addition', { label: "RUSTY'S BATTERY MATH", icon: '🔋', gauge: { current: 0, total: 2, icon: '🔋' } });
  await askMath('addition', { label: "RUSTY'S BATTERY MATH", icon: '🔋', gauge: { current: 1, total: 2, icon: '🔋' } });

  await ui.dialogue([
    { who: 'rusty', text: 'POWER: 100%! Hop on, friends — next stop, Sunset Canyon! Wheeeee!' },
    { who: 'bolt', text: 'While we ride — Mars quiz! My databank says you\'ll like this one.' }
  ]);
  await askScience('mars');

  // "arrive" at canyon: tint the sky, reveal shard
  scene.scene.background = new THREE.Color(0x8f3a1e);
  await ui.dialogue([{ who: 'rusty', text: 'Sunset Canyon! And there it is... glowing like a campfire. Go get it, Cadet!' }]);
  await shardPickup(scene);
  await ui.giveShard('Mars');
  await ui.giveCard('rusty');

  await ui.dialogue([
    { who: 'bolt', text: 'Two shards down, five to go! My scanner points to Europa next — an icy moon of Jupiter with a SECRET under its ice.' },
    { who: 'rusty', text: 'Good luck! Bzzzt — and thank you, friends!' }
  ]);

  await closeScene(game, scene);
}

/* ============================================================
   CHAPTER 3 — EUROPA
============================================================ */
export async function chapterEuropa(game) {
  const scene = await openScene(game, 'europa');
  for (let i = 0; i < 8; i++) {
    const c = makeCrystal(0x9ad4ff, 0.8 + Math.random() * 1.8);
    const a = Math.random() * Math.PI * 2;
    const d = 9 + Math.random() * 12;
    scene.place(c, Math.cos(a) * d, Math.sin(a) * d * 0.7 - 2);
  }

  // Jupiter looming overhead
  const jupiter = new THREE.Mesh(
    new THREE.SphereGeometry(12, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0xd8b48a, roughness: 1 })
  );
  jupiter.position.set(-22, 18, -50);
  scene.scene.add(jupiter);

  const pip = scene.place(makeAlien('pip'), 3, -3, { id: 'pip' });

  await ui.dialogue([
    { who: 'bolt', text: 'Europa! See that giant striped ball in the sky? That\'s JUPITER — the biggest planet of all.' },
    { who: 'bolt', text: 'And under this ice is a hidden ocean with more water than all of Earth\'s oceans! Whoa — something purple is waving at us!' }
  ]);

  await scene.waitInteract('pip');
  await ui.dialogue([
    { who: 'pip', text: 'Blub-blub! Hello surface-walkers! I\'m Pip! I squeezed up through an ice crack to find help.' },
    { who: 'pip', text: 'A singing light crashed into our ocean! My family sent a message — can you read it?' }
  ]);
  await askReadingSet('europa', 3, { label: 'READ THE OCEAN MESSAGE' });
  await ui.giveClue('c3');

  await ui.dialogue([
    { who: 'pip', text: 'The bubble garden is right below us! But the ice is thick. Our drill needs power — it runs on MINUS-energy. Take-away math!' }
  ]);
  await askMath('subtraction', { label: 'POWER THE ICE DRILL', icon: '🧊', gauge: { current: 0, total: 2, icon: '🧊' } });
  await askMath('subtraction', { label: 'POWER THE ICE DRILL', icon: '🧊', gauge: { current: 1, total: 2, icon: '🧊' } });

  await ui.dialogue([
    { who: 'bolt', text: 'Drill is humming! Three frosty mounds ahead — Luma\'s shard sleeps under ONE of them. Drill away, Cadet!' }
  ]);

  const mounds = [];
  const shardIndex = Math.floor(Math.random() * 3);
  for (let i = 0; i < 3; i++) {
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xdfeef8, flatShading: true, roughness: 0.3 })
    );
    mound.scale.y = 0.7;
    mound.userData.id = 'mound-' + i;
    mound.userData.isShard = i === shardIndex;
    scene.place(mound, -6 + i * 6, -5, { id: 'mound-' + i });
    mounds.push(mound);
  }
  await iceDrill(scene, mounds, shardIndex);

  await ui.dialogue([{ who: 'pip', text: 'Blub! THERE it is — all warm and twinkly from our bubble garden!' }]);
  await shardPickup(scene);
  await ui.giveShard('Europa');
  await ui.giveCard('pip');

  await ui.dialogue([
    { who: 'pip', text: 'Before you go — my ocean teacher says you surface-folk know things. Is it true what they say about my moon?' }
  ]);
  await askScience('europa', { label: "PIP'S QUESTION", icon: '🐙' });
  await ui.dialogue([
    { who: 'bolt', text: 'Three shards! My scanner hears music coming from SATURN\'S RINGS next. Someone there saw everything.' },
    { who: 'pip', text: 'Blub-blub-bye, heroes!' }
  ]);

  await closeScene(game, scene);
}

/* ============================================================
   CHAPTER 4 — SATURN
============================================================ */
export async function chapterSaturn(game) {
  const scene = await openScene(game, 'saturn');
  scatterRocks(scene, 8, 0xccb078);

  // ring arcs across the sky
  for (let i = 0; i < 3; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(30 + i * 4, 0.3, 8, 60, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xe8d8a8, transparent: true, opacity: 0.5 })
    );
    arc.position.set(0, 5, -40);
    arc.rotation.z = Math.PI * 0.05;
    scene.scene.add(arc);
  }

  const zip = scene.place(makeAlien('zip'), -3, -4, { id: 'zip' });

  await ui.dialogue([
    { who: 'bolt', text: 'Saturn! Those rings are made of billions of pieces of ice and rock, all racing around together.' },
    { who: 'radio', text: '*kssht* —ello? Anybody out there? This is Zip, broadcasting from the ring-surf station! *kssht*' },
    { who: 'bolt', text: 'A radio message! Let\'s read the whole thing carefully.' }
  ]);
  await askReadingSet('saturn', 3, { label: 'READ RING SURFER RADIO' });

  await scene.waitInteract('zip');
  await ui.dialogue([
    { who: 'zip', text: 'COWABUNGA! Real visitors! You read my radio call? Then you know the starlight is bouncing around Ring B.' },
    { who: 'zip', text: 'I saw it streak in from WAY out past Neptune — from the Kuiper Belt! Something out there must have flung it.' }
  ]);
  await ui.giveClue('c4');

  await ui.dialogue([
    { who: 'zip', text: 'Wanna catch it? Then you gotta SURF! The ring chunks drift in a counting-by-fives rhythm. Warm up those pattern skills!' }
  ]);
  await askMath('patterns', { label: "ZIP'S SURF SCHOOL", icon: '🏄', gauge: { current: 0, total: 1, icon: '🏄' } });

  await ui.dialogue([
    { who: 'zip', text: 'You\'re ready! Tap LEFT, MIDDLE, or RIGHT to steer your board. Surf through the gates counting by FIVES: 5, 10, 15... GO GO GO!' }
  ]);

  await ui.fade(true);
  const surf = new RingSurfScene(game, [5, 10, 15, 20, 25]);
  game.setScene(surf);
  await ui.fade(false);
  await surf.run();
  await ui.fade(true);
  surf.dispose();
  game.setScene(scene);
  await ui.fade(false);

  await ui.dialogue([{ who: 'zip', text: 'GNARLY! You surfed it right into the catch-net! Go grab your prize, dude!' }]);
  await shardPickup(scene);
  await ui.giveShard('Saturn');
  await ui.giveCard('zip');

  await askScience('saturn', { label: "ZIP'S RING TRIVIA", icon: '🏄' });
  await ui.dialogue([
    { who: 'bolt', text: 'Four shards! Zip\'s clue points past Neptune... to PLUTO and the icy Kuiper Belt. Bundle up, Cadet — it\'s cold out there.' }
  ]);

  await closeScene(game, scene);
}

/* ============================================================
   CHAPTER 5 — PLUTO & THE KUIPER BELT
============================================================ */
export async function chapterPluto(game) {
  const scene = await openScene(game, 'pluto');
  for (let i = 0; i < 9; i++) {
    const c = makeCrystal(0xbfe8ff, 1 + Math.random() * 2.2);
    const a = Math.random() * Math.PI * 2;
    const d = 9 + Math.random() * 13;
    scene.place(c, Math.cos(a) * d, Math.sin(a) * d * 0.7 - 2);
  }

  const frost = scene.place(makeAlien('frost'), -4, -3, { id: 'frost' });
  const frost2 = scene.place(makeAlien('frost'), 5, -5, {});
  frost2.scale.setScalar(0.7);

  await ui.dialogue([
    { who: 'bolt', text: 'Pluto — the famous dwarf planet, with its giant ice heart. We\'re billions of miles from the Sun now.' },
    { who: 'bolt', text: 'Brrr. Even my circuits are shivering. Look — little glowing sprites!' }
  ]);

  await scene.waitInteract('frost');
  await ui.dialogue([
    { who: 'frost', text: 'Travelers! We are the Frost Sprites. We saw your shard — our comet friend Whizzer is carrying it in his tail!' },
    { who: 'frost', text: 'But first... you must read our warning. Something is WRONG in the far dark.' }
  ]);
  await askReadingSet('pluto', 3, { label: 'READ THE ICY WARNING' });
  await ui.giveClue('c5');

  await ui.dialogue([
    { who: 'bolt', text: 'Icy worlds bunching up... like something invisible is herding them?! Cadet — REAL astronomers on Earth noticed this exact thing!' },
    { who: 'bolt', text: 'Some of them think a hidden ninth planet is out there tugging everything. They call it... PLANET NINE.' },
    { who: 'frost', text: 'The Shadow Planet has a name, then. Catch Whizzer — his shard may light the way to it.' },
    { who: 'frost', text: 'But Whizzer is FAST. To match his zoom, charge your boots with multiplying power!' }
  ]);
  await askMath('multiplication', { label: 'CHARGE YOUR ZOOM BOOTS', icon: '⚡', gauge: { current: 0, total: 2, icon: '⚡' } });
  await askMath('wordprob', { label: 'CHARGE YOUR ZOOM BOOTS', icon: '⚡', gauge: { current: 1, total: 2, icon: '⚡' } });

  await ui.dialogue([{ who: 'frost', text: 'Here he comes! Tap Whizzer the comet as he swoops by — four taps and he\'ll stop to chat!' }]);
  const comet = await cometTag(scene, game);

  await ui.dialogue([
    { who: 'radio', text: 'WHEEE-HEE-HEE! You caught me, you caught me! Nobody EVER catches Whizzer!' },
    { who: 'radio', text: 'Here\'s your sparkly rock back. It was tickling my tail anyway. And listen... I\'ve flown past the far dark. The Shadow Planet is REAL. I\'ve felt its pull.' }
  ]);
  await shardPickup(scene);
  await ui.giveShard('Pluto');
  await ui.giveCard('frost');
  await ui.giveCard('comet');

  await askScience('comets', { label: "WHIZZER'S COMET QUIZ", icon: '☄️' });
  await askScience('kuiper', { label: 'KUIPER BELT CHECK', icon: '❄️' });

  await ui.dialogue([
    { who: 'bolt', text: 'Five shards!! Now, how do we FIND an invisible planet? We can\'t just fly around the dark forever...' },
    { who: 'bolt', text: 'Wait. WAIT! Earth just finished building the mightiest sky-scanning telescope ever: the VERA RUBIN OBSERVATORY. If anything can spot Planet Nine, it\'s them!' },
    { who: 'frost', text: 'Then fly, heroes. Find the Shadow Planet. And tell it... the Frost Sprites are not angry. Just curious.' }
  ]);

  await closeScene(game, scene);
}

/* ============================================================
   CHAPTER 6 — THE HUNT FOR PLANET NINE
============================================================ */
export async function chapterPlanetNine(game) {
  // Part A: the observatory station
  const scene = await openScene(game, 'observatory');

  // telescope dome prop
  const dome = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 2.4, 12), new THREE.MeshStandardMaterial({ color: 0xc8cdd8, flatShading: true }));
  base.position.y = 1.2;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(2.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8ecf5, flatShading: true }));
  cap.position.y = 2.4;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 2.8, 10), new THREE.MeshStandardMaterial({ color: 0x4a55c0, flatShading: true }));
  tube.position.set(0, 3.4, 0.8);
  tube.rotation.x = -0.7;
  dome.add(base, cap, tube);
  scene.place(dome, 5, -6, { id: 'dome' });

  const stella = scene.place(makeAlien('stella'), -2, -3, { id: 'stella' });

  await ui.dialogue([
    { who: 'bolt', text: 'The Vera Rubin Observatory science station! Its giant camera photographs the WHOLE sky every few nights.' },
    { who: 'bolt', text: 'It\'s named after Vera Rubin, a famous astronomer who found clues about invisible dark matter. Fitting, right? We\'re hunting something invisible too!' }
  ]);

  await scene.waitInteract('stella');
  await ui.dialogue([
    { who: 'stella', text: 'Cadets! Dr. Stella, night-shift astronomer. You\'re hunting Planet Nine? So am I! Half the astronomers on Earth are watching our data for it.' },
    { who: 'stella', text: 'My notebook explains how the hunt works. Study it — then I\'ll let you use the blink machine!' }
  ]);
  await askReadingSet('planet9', 3, { label: "DR. STELLA'S NOTEBOOK" });
  await askScience('rubin', { label: 'OBSERVATORY TRAINING', icon: '🔭' });

  await ui.dialogue([
    { who: 'stella', text: 'You\'re ready. This is the BLINK MACHINE: it flips between two photos of the same stars, taken nights apart.' },
    { who: 'stella', text: 'Stars hold perfectly still. But a planet sneaks. Find the dot that MOVES — three photos, increasingly tricky. This is EXACTLY how we hunt!' }
  ]);

  await blinkComparison(1);
  await ui.dialogue([{ who: 'stella', text: 'YES! That\'s the eye of a planet hunter! Two more — they get fainter, just like the real search.' }]);
  await blinkComparison(2);
  await blinkComparison(3);

  await ui.dialogue([
    { who: 'stella', text: '*checks the numbers, hands shaking* Cadet... this dot is BIG, FAR, and REAL. You just helped find the Shadow Planet. PLANET NINE!' },
    { who: 'stella', text: 'I\'m sending the coordinates to your ship. Go meet our new neighbor. And... say hello for all of us.' }
  ]);
  await ui.giveClue('c6');
  await ui.giveCard('stella');
  game.checkBadges();

  await closeScene(game, scene);

  // Part B: fly to Planet Nine itself
  await game.flight('planet9', 'Planet Nine');

  const dark = await openScene(game, 'planet9');
  scatterRocks(dark, 8, 0x3a2a5e);
  // the planet's "voice": a deep purple glow
  const presence = makeGlowSprite(0x9a6fe0, 14);
  presence.position.set(0, 8, -20);
  dark.scene.add(presence);
  const lumaGlow = makeLuma(0.6);
  dark.place(lumaGlow, 0, -5, { id: 'glow' });

  await ui.dialogue([
    { who: 'bolt', text: 'We\'re here. The first explorers EVER to see Planet Nine. It\'s so quiet... and so dark. The Sun is just a bright star from here.' },
    { who: 'bolt', text: 'My sensors found a warm little light by those rocks. Could it be...?' }
  ]);

  await dark.waitInteract('glow');
  await ui.dialogue([
    { who: 'luma', text: 'You came... even all the way out here. This is where I fell first. The big quiet planet has been keeping my shard warm.' },
    { who: 'nine', text: '......hello, little ones. I am sorry about the small star. My gravity is very strong, and she drifted too close. I never meant to break her.' },
    { who: 'player', text: 'You\'re not a villain at all... you\'re just really, really big. Gravity isn\'t mean — it\'s just strong!' },
    { who: 'nine', text: 'The hidden ones thank you for finding me. Even shadows like to be known. Take her shard. And take her home — she belongs in the Orion Nebula, where stars are born.' }
  ]);
  await shardPickup(dark);
  await ui.giveShard('Planet Nine');
  await ui.giveCard('nine');
  await askScience('planet9', { label: 'PLANET NINE DEBRIEF', icon: '🟣' });

  await ui.dialogue([
    { who: 'bolt', text: 'SIX shards! One left — and now we know where home is. Setting course for the ORION NEBULA: the star nursery!' },
    { who: 'luma', text: 'Home... I can almost hear my brothers and sisters singing.' }
  ]);

  await closeScene(game, dark);
}

/* ============================================================
   CHAPTER 7 — THE ORION NEBULA (finale)
============================================================ */
export async function chapterFinale(game) {
  const scene = await openScene(game, 'nebula');

  // nebula glow clouds
  const colors = [0xff9ec8, 0x9a6fe0, 0x5ce8ff, 0xffd95c];
  for (let i = 0; i < (game.lowDetail ? 8 : 16); i++) {
    const puff = makeGlowSprite(colors[i % colors.length], 14 + Math.random() * 20);
    puff.position.set((Math.random() - 0.5) * 70, 4 + Math.random() * 22, -20 - Math.random() * 50);
    scene.scene.add(puff);
  }
  // baby stars twinkling
  for (let i = 0; i < 7; i++) {
    const baby = makeLuma(0.35);
    baby.position.set(-12 + i * 4, 9 + Math.sin(i * 2) * 3, -25);
    scene.scene.add(baby);
  }

  const luma = scene.place(makeLuma(1), 0, -2, { id: 'luma' });

  await ui.dialogue([
    { who: 'bolt', text: 'The Orion Nebula... a giant glowing cloud where stars are BORN. Cadet, we made it. This is Luma\'s nursery.' },
    { who: 'luma', text: 'I remember now! I remember everything! Before we put me back together — let me tell you my whole story.' }
  ]);
  await askReadingSet('finale', 3, { label: "LUMA'S STORY" });

  await ui.dialogue([
    { who: 'bolt', text: 'Now, Detective Cadet — time to SOLVE the mystery, clue by clue. My databank will quiz you. Get them right and the shards will sing!' }
  ]);

  // the deduction: solve the mystery from collected clues
  const deduction = [
    {
      kind: 'science', skill: 'science', concept: 'finale-who',
      prompt: 'MYSTERY QUESTION 1:\nWhat pulled Luma off her path and shattered her?',
      options: ['Planet Nine\'s gravity', 'A hungry black hole', 'A sneeze from Jupiter'],
      answer: 'Planet Nine\'s gravity',
      explain: 'Every clue pointed to the Shadow Planet — Planet Nine. Its strong gravity grabbed Luma as she drifted past.'
    },
    {
      kind: 'science', skill: 'science', concept: 'finale-clue',
      prompt: 'MYSTERY QUESTION 2:\nWhat was the FIRST clue that something invisible was out there?',
      options: ['The icy worlds bunching up strangely', 'A treasure map', 'Loud space music'],
      answer: 'The icy worlds bunching up strangely',
      explain: 'The far icy worlds crowded to one side, like sheep herded by an invisible dog. Real astronomers noticed this too — it\'s why they suspect Planet Nine exists!'
    },
    {
      kind: 'science', skill: 'science', concept: 'finale-how',
      prompt: 'MYSTERY QUESTION 3:\nHow did we finally FIND Planet Nine?',
      options: ['Comparing sky photos to spot a moving dot', 'Asking a magic mirror', 'Following a rainbow'],
      answer: 'Comparing sky photos to spot a moving dot',
      explain: 'The Vera Rubin Observatory\'s blink machine! Stars hold still between photos, but a planet moves. That\'s how real planet hunters work.'
    }
  ];
  for (const q of deduction) {
    await ui.askQuestion({ ...q, options: [...q.options].sort(() => Math.random() - 0.5) }, { contextLabel: 'SOLVE THE MYSTERY', icon: '🕵️' });
  }
  await ui.giveClue('c7');

  await ui.dialogue([
    { who: 'luma', text: 'And look — my brothers and sisters kept my SEVENTH shard safe! It fell all the way home when I shattered. The nursery caught it like a baseball mitt!' }
  ]);
  await shardPickup(scene);
  await ui.giveShard('the Orion Nebula');

  await ui.dialogue([
    { who: 'luma', text: 'I can feel it... the shards are singing! Place them around me, and answer the nursery\'s questions to light each one!' },
    { who: 'bolt', text: 'Seven shards, seven sparks! Let\'s light up a STAR, Cadet!' }
  ]);

  // light the star: 7 quick mixed review questions, each one brightens Luma
  const reviewPlan = ['counting', 'addition', 'subtraction', 'patterns', 'science:nebula', 'science:stars', 'wordprob'];
  for (let i = 0; i < reviewPlan.length; i++) {
    const spec = reviewPlan[i];
    const gauge = { current: i, total: reviewPlan.length, icon: '💎' };
    if (spec.startsWith('science:')) {
      await askScience(spec.split(':')[1], { label: `LIGHT SHARD ${i + 1} OF 7`, icon: '💎', gauge });
    } else {
      await askMath(spec, { label: `LIGHT SHARD ${i + 1} OF 7`, icon: '💎', gauge });
    }
    sfx.shard();
    const k = (i + 1) / 7;
    luma.userData.core.material.emissiveIntensity = 2.4 + k * 6;
    luma.scale.setScalar(1 + k * 1.6);
    ui.toast(`💎 Shard ${i + 1} of 7 is glowing!`, true);
  }

  // star reborn!
  await animate(2000, (k) => {
    luma.scale.setScalar(2.6 + k * 2);
    luma.position.y = k * 7;
  });
  sfx.fanfare();

  const s = loadSave();
  await ui.dialogue([
    { who: 'luma', text: 'I\'m... I\'m WHOLE! I\'m a real star again! And it\'s all because one brave cadet never stopped asking questions.' },
    { who: 'luma', text: `${s.name}, whenever you look up at Orion — below the three belt stars, at the fuzzy little patch — that\'s my nursery. I\'ll be the one shining EXTRA bright. For you.` },
    { who: 'nine', text: '...and somewhere in the far dark, a shadow planet is smiling. Goodbye, little star. Goodbye, planet hunters.' },
    { who: 'bolt', text: 'Mission... COMPLETE. You solved a mystery real scientists are still working on. Keep watching the sky, Cadet — the Rubin Observatory hunt is happening RIGHT NOW, for real!' }
  ]);

  await ui.rewardBurst('🌟', 'MISSION COMPLETE!', `Cadet ${s.name} brought Luma home across the whole solar system — and found Planet Nine along the way. The galaxy will tell this story forever.`);

  await closeScene(game, scene);
}

export const CHAPTER_SCRIPTS = [chapterMoon, chapterMars, chapterEuropa, chapterSaturn, chapterPluto, chapterPlanetNine, chapterFinale];

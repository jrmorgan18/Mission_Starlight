// The conductor: renderer, scene switching, story progression, badges.
import * as THREE from 'three';
import { loadSave, save, resetSave } from './save.js';
import { CHAPTERS, BADGES } from './content.js';
import { CHAPTER_SCRIPTS } from './planets/chapters.js';
import { FlightScene } from './flight/flight.js';
import { makeStarfield, makePlanet } from './world/builders.js';
import * as ui from './ui/ui.js';
import { pickMath } from './edu/engine.js';
import { openParentZone } from './ui/parent.js';
import { sfx } from './audio.js';
import { collectSagaPiece } from './saga.js';

const FUEL_SKILLS = ['counting', 'addition', 'subtraction', 'multiplication', 'comparison', 'multiplication', 'wordprob'];

class TitleBackdrop {
  constructor(game) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 2000);
    this.camera.position.set(0, 2, 26);
    this.scene.add(makeStarfield(game.lowDetail ? 500 : 1200));
    this.scene.add(new THREE.HemisphereLight(0x8899ff, 0x110a22, 2.2));
    const sun = new THREE.DirectionalLight(0xfff2dd, 3.2);
    sun.position.set(30, 20, 10);
    this.scene.add(sun);
    this.planets = [];
    const layout = [['saturn', 6, -28, 4, -60], ['mars', 2.4, 22, -4, -40], ['moon', 1.6, 12, 7, -25], ['planet9', 3.5, -14, -7, -50]];
    for (const [key, r, x, y, z] of layout) {
      const p = makePlanet(key, r);
      p.position.set(x, y, z);
      this.scene.add(p);
      this.planets.push(p);
    }
  }
  update(dt, t) {
    for (const p of this.planets) p.rotation.y += dt * 0.12;
    this.camera.position.x = Math.sin(t * 0.08) * 4;
    this.camera.lookAt(0, 0, -30);
  }
  dispose() {}
}

export class Game {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
    this.renderer.setSize(innerWidth, innerHeight);
    document.getElementById('scene').appendChild(this.renderer.domElement);

    this.activeScene = null;
    this.lowDetail = false;
    this.fpsSamples = [];
    this.clock = new THREE.Clock();

    addEventListener('resize', () => {
      this.renderer.setSize(innerWidth, innerHeight);
      if (this.activeScene?.camera) {
        this.activeScene.camera.aspect = innerWidth / innerHeight;
        this.activeScene.camera.updateProjectionMatrix();
      }
    });

    const loop = () => {
      requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.1);
      const t = this.clock.elapsedTime;
      this.watchPerformance(dt);
      if (this.activeScene) {
        this.activeScene.update?.(dt, t);
        this.renderer.render(this.activeScene.scene, this.activeScene.camera);
      }
    };
    loop();
  }

  watchPerformance(dt) {
    this.fpsSamples.push(dt);
    if (this.fpsSamples.length >= 180) {
      const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
      this.fpsSamples.length = 0;
      if (avg > 1 / 24 && !this.lowDetail) {        // struggling: drop detail for future scenes
        this.lowDetail = true;
        this.renderer.setPixelRatio(1);
      }
    }
  }

  setScene(sceneObj) {
    this.activeScene = sceneObj;
    if (sceneObj?.camera) {
      sceneObj.camera.aspect = innerWidth / innerHeight;
      sceneObj.camera.updateProjectionMatrix();
    }
  }

  openParentZone() {
    openParentZone(() => location.reload());
  }

  checkBadges() {
    const s = loadSave();
    for (const badge of BADGES) {
      const earned = badge.test(s);
      if (earned && !s.badges.includes(badge.id)) {
        s.badges.push(badge.id);
        save();
        const prize = s.parent.prizes.find((p) => p.milestone === badge.id);
        ui.rewardBurst(badge.icon, `Badge earned: ${badge.name}!`,
          prize ? `Show a grown-up — this badge is worth a real prize: "${prize.reward}" 🎁` : 'You\'re becoming a legend of the spaceways!');
      }
      if (badge.id === 'finish' && earned) collectSagaPiece('game1');
    }
  }

  /** If the screen is still black from a scene change, fade back in over the starry backdrop. */
  async toBackdrop() {
    if (!this.backdrop) this.backdrop = new TitleBackdrop(this);
    this.setScene(this.backdrop);
    if (ui.isFaded()) await ui.fade(false);
  }

  /** Refuel (math gate) + fly the ship to a destination. */
  async flight(destKey, destName) {
    if (ui.isFaded()) await this.toBackdrop();
    const s = loadSave();
    const chapterIdx = Math.min(s.chapter, 6);
    await ui.dialogue([
      { who: 'bolt', text: `Course set for ${destName}! But the fuel mixer needs calculations. Ready, Cadet?` }
    ]);
    const fuelQuestions = s.chapter === 0 ? 1 : 2;
    for (let i = 0; i < fuelQuestions; i++) {
      await ui.askQuestion(pickMath(FUEL_SKILLS[chapterIdx]), {
        contextLabel: `FUEL CALCULATION ${i + 1} OF ${fuelQuestions}`,
        icon: '⛽',
        gauge: { current: i, total: fuelQuestions, icon: '⛽' }
      });
    }
    await ui.dialogue([
      { who: 'bolt', text: 'Tanks FULL! Use the joystick to steer, hold TURBO to zoom, grab ⭐ star bits, and dodge those asteroids!' }
    ]);

    await ui.fade(true);
    const flight = new FlightScene(this, destKey, destName);
    this.setScene(flight);
    await ui.fade(false);
    await flight.run();      // resolves faded-to-black after landing
    flight.dispose();
  }

  async start() {
    const s = loadSave();
    ui.buildHUD(this);
    this.checkBadges();   // backfills saga progress for already-finished saves
    await this.toBackdrop();

    const choice = await ui.titleScreen(!!s.name);
    if (choice === 'new') {
      resetSave();
      return this.start();
    }

    if (!s.name) {
      const name = await ui.nameEntry();
      s.name = name;
      save();
    }

    if (!s.seenIntro) {
      s.seenIntro = true;
      save();
      await ui.dialogue([
        { who: 'bolt', text: `Cadet ${s.name}, reporting for duty! I'm Bolt, your robot co-pilot. Beep!` },
        { who: 'bolt', text: 'Last night, every telescope on Earth saw the same thing: a tiny star FELL across the sky and shattered into seven glowing pieces!' },
        { who: 'bolt', text: 'The Space Cadets picked US to investigate. The first sparkle-trail leads to... the MOON. Buckle up!' }
      ]);
    }

    // story loop
    while (loadSave().chapter < CHAPTERS.length) {
      const i = loadSave().chapter;
      const ch = CHAPTERS[i];
      if (ui.isFaded()) await this.toBackdrop();
      try {
        await ui.chapterCard(i + 1, ch.name, ch.sub);
        await this.flight(ch.planet, ch.name);
        await CHAPTER_SCRIPTS[i](this);
        const st = loadSave();
        st.chapter = i + 1;
        save();
        this.checkBadges();
      } catch (e) {
        if (e instanceof ui.DemotionSignal) { await this.goBackAChapter(i); continue; }
        throw e;
      }
    }

    // story complete: free-play replay menu
    await this.freePlay();
  }

  /** Three cumulative wrong answers: bounce the player back one planet to practice, then work forward again. */
  async goBackAChapter(fromIndex) {
    const target = Math.max(0, fromIndex - 1);
    const st = loadSave();
    st.chapter = target;
    save();
    // tear down any half-built chapter scene so we return cleanly to the backdrop
    if (this.activeScene && this.activeScene !== this.backdrop && this.activeScene.dispose) {
      try { this.activeScene.dispose(); } catch { /* best effort */ }
    }
    ui.setObjective('');
    if (!ui.isFaded()) await ui.fade(true);
    await this.toBackdrop();
    await ui.dialogue([
      { who: 'bolt', text: `That's three oopsies, Cadet — totally okay! Let's zoom back to ${CHAPTERS[target].name} and warm up those brain-thrusters. 🚀` }
    ]);
  }

  async freePlay() {
    for (;;) {
      await this.toBackdrop();
      const pick = await this.replayMenu();
      try {
        await ui.chapterCard(pick + 1, CHAPTERS[pick].name, CHAPTERS[pick].sub);
        await this.flight(CHAPTERS[pick].planet, CHAPTERS[pick].name);
        await CHAPTER_SCRIPTS[pick](this);
      } catch (e) {
        if (!(e instanceof ui.DemotionSignal)) throw e;   // in free-play, just bow back out to the menu
      }
    }
  }

  replayMenu() {
    return new Promise((resolve) => {
      const screen = document.createElement('div');
      screen.className = 'screen dim';
      const title = document.createElement('div');
      title.className = 'title-sub';
      title.textContent = '🌟 Mission complete! Re-fly any adventure:';
      screen.appendChild(title);
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:80vw;';
      CHAPTERS.forEach((ch, i) => {
        const b = document.createElement('button');
        b.className = 'dlg-btn primary';
        b.textContent = `${i + 1}. ${ch.name}`;
        b.onclick = () => { sfx.tap(); screen.remove(); resolve(i); };
        wrap.appendChild(b);
      });
      screen.appendChild(wrap);
      document.getElementById('ui').appendChild(screen);
    });
  }
}

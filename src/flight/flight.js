// Flight mode: pilot the ship through open space toward the next planet.
// Steer with the virtual joystick (or WASD/arrows), hold TURBO to speed up.
// Bumping an asteroid just slows you down — no fail states, only adventure.
import * as THREE from 'three';
import { makeStarfield, makeShip, makePlanet, makeGlowSprite, makeRock } from '../world/builders.js';
import * as ui from '../ui/ui.js';
import { sfx } from '../audio.js';

const BOUNDS_X = 14, BOUNDS_Y = 8;

export class FlightScene {
  constructor(game, destKey, destName) {
    this.game = game;
    this.destName = destName;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0b0e2a, 0.0014);

    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 2000);
    this.camera.position.set(0, 3.2, 9);

    this.scene.add(makeStarfield(this.game.lowDetail ? 700 : 1600));
    this.scene.add(new THREE.HemisphereLight(0x8899ff, 0x110a22, 1.2));
    const sun = new THREE.DirectionalLight(0xfff2dd, 2.4);
    sun.position.set(40, 30, 20);
    this.scene.add(sun);

    // a decorative sun off to the side
    const sunBall = makePlanet('sun', 14);
    sunBall.position.set(-160, 40, -420);
    this.scene.add(sunBall);

    // destination planet, far ahead — grows as you approach
    this.planet = makePlanet(destKey, 30);
    this.planet.position.set(0, 0, -700);
    this.scene.add(this.planet);

    this.ship = makeShip();
    this.scene.add(this.ship);

    this.progress = 0;          // 0 → 1 over the trip
    this.speed = 1;
    this.input = { x: 0, y: 0, thrust: false };
    this.done = false;
    this.landing = false;
    this.shake = 0;

    this.asteroids = [];
    this.bits = [];
    const detail = this.game.lowDetail ? 0.55 : 1;
    for (let i = 0; i < Math.round(26 * detail); i++) this.spawnAsteroid(true);
    for (let i = 0; i < Math.round(16 * detail); i++) this.spawnBit(true);

    this.keys = {};
    this.onKey = (e) => {
      const down = e.type === 'keydown';
      this.keys[e.key.toLowerCase()] = down;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
    };
    addEventListener('keydown', this.onKey);
    addEventListener('keyup', this.onKey);
    this.buildControls();
  }

  /* ----- touch controls ----- */
  buildControls() {
    const uiRoot = document.getElementById('ui');

    this.joy = document.createElement('div');
    this.joy.id = 'joystick';
    const stick = document.createElement('div');
    stick.className = 'stick';
    this.joy.appendChild(stick);
    uiRoot.appendChild(this.joy);

    const setStick = (dx, dy) => {
      stick.style.transform = `translate(${dx * 36}px, ${dy * 36}px)`;
      this.input.x = dx;
      this.input.y = -dy;
    };
    const steerFrom = (e) => {
      const r = this.joy.getBoundingClientRect();
      let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const len = Math.hypot(dx, dy) || 1;
      if (len > 1) { dx /= len; dy /= len; }
      setStick(dx, dy);
    };

    // iPad Safari delivers touch pointermove reliably only when we preventDefault
    // and track the drag on window — setPointerCapture alone is flaky there.
    let joyId = null;
    const joyMove = (e) => { if (e.pointerId === joyId) { e.preventDefault(); steerFrom(e); } };
    const joyEnd = (e) => { if (e.pointerId === joyId) { joyId = null; setStick(0, 0); } };
    this.joy.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      joyId = e.pointerId;
      steerFrom(e);              // a press alone already steers, even without a drag
    }, { passive: false });
    window.addEventListener('pointermove', joyMove, { passive: false });
    window.addEventListener('pointerup', joyEnd);
    window.addEventListener('pointercancel', joyEnd);

    this.thrustBtn = document.createElement('button');
    this.thrustBtn.id = 'thrust-btn';
    this.thrustBtn.textContent = 'TURBO 🔥';
    let thrustId = null;
    const thrustStart = (e) => {
      e.preventDefault();
      thrustId = e.pointerId;
      this.input.thrust = true;
      this.thrustBtn.classList.add('held');
      sfx.thrust();
    };
    // End on pointer-UP, never pointerleave: the .held scale transform shrinks the
    // button under the finger and would fire leave instantly on iPad, cutting boost.
    const thrustEnd = (e) => {
      if (thrustId !== null && e.pointerId !== thrustId) return;
      thrustId = null;
      this.input.thrust = false;
      this.thrustBtn.classList.remove('held');
    };
    this.thrustBtn.addEventListener('pointerdown', thrustStart, { passive: false });
    window.addEventListener('pointerup', thrustEnd);
    window.addEventListener('pointercancel', thrustEnd);
    uiRoot.appendChild(this.thrustBtn);

    // window-level handlers to detach when we leave the flight
    this._winCtl = [['pointermove', joyMove], ['pointerup', joyEnd], ['pointercancel', joyEnd], ['pointerup', thrustEnd], ['pointercancel', thrustEnd]];
  }

  removeControls() {
    this.joy?.remove();
    this.thrustBtn?.remove();
    removeEventListener('keydown', this.onKey);
    removeEventListener('keyup', this.onKey);
    if (this._winCtl) { for (const [type, fn] of this._winCtl) window.removeEventListener(type, fn); this._winCtl = null; }
  }

  /* ----- spawners ----- */
  spawnAsteroid(initial = false) {
    const rock = makeRock(0.8 + Math.random() * 1.6, 0x77707e);
    rock.position.set(
      (Math.random() * 2 - 1) * BOUNDS_X * 1.4,
      (Math.random() * 2 - 1) * BOUNDS_Y * 1.4,
      initial ? -30 - Math.random() * 320 : -340
    );
    rock.userData.spin = new THREE.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(0.8);
    this.scene.add(rock);
    this.asteroids.push(rock);
  }

  spawnBit(initial = false) {
    const bit = makeGlowSprite(0xffd95c, 2.2);
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.35, 0),
      new THREE.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffd95c, emissiveIntensity: 2 })
    );
    const group = new THREE.Group();
    group.add(bit, star);
    group.position.set(
      (Math.random() * 2 - 1) * BOUNDS_X,
      (Math.random() * 2 - 1) * BOUNDS_Y,
      initial ? -30 - Math.random() * 320 : -340
    );
    this.scene.add(group);
    this.bits.push(group);
  }

  /* ----- main loop ----- */
  update(dt, t) {
    if (this.done) return;
    const input = this.input;

    // keyboard merge
    const kx = (this.keys['arrowright'] || this.keys['d'] ? 1 : 0) - (this.keys['arrowleft'] || this.keys['a'] ? 1 : 0);
    const ky = (this.keys['arrowup'] || this.keys['w'] ? 1 : 0) - (this.keys['arrowdown'] || this.keys['s'] ? 1 : 0);
    const ix = kx || input.x;
    const iy = ky || input.y;
    const thrust = input.thrust || this.keys[' '];

    if (!this.landing) {
      // steer
      this.ship.position.x = THREE.MathUtils.clamp(this.ship.position.x + ix * 14 * dt, -BOUNDS_X, BOUNDS_X);
      this.ship.position.y = THREE.MathUtils.clamp(this.ship.position.y + iy * 10 * dt, -BOUNDS_Y, BOUNDS_Y);
      this.ship.rotation.z = THREE.MathUtils.lerp(this.ship.rotation.z, -ix * 0.6, dt * 6);
      this.ship.rotation.x = THREE.MathUtils.lerp(this.ship.rotation.x, iy * 0.35, dt * 6);

      const target = thrust ? 2.6 : 1;
      this.speed = THREE.MathUtils.lerp(this.speed, target, dt * 2.5);
      const rate = new URLSearchParams(location.search).has('fast') ? 0.15 : 0.012;
      this.progress += dt * rate * this.speed;
      this.ship.userData.engineGlow.scale.setScalar(1 + this.speed * 0.5 + Math.sin(t * 20) * 0.1);
      ui.setObjective(`🚀 Fly to ${this.destName}! ${Math.min(99, Math.round(this.progress * 100))}%`);
    }

    const travel = 60 * this.speed * dt;

    // move world toward the ship
    for (const rock of this.asteroids) {
      rock.position.z += travel;
      rock.rotation.x += rock.userData.spin.x * dt;
      rock.rotation.y += rock.userData.spin.y * dt;
      if (rock.position.z > 12) {
        rock.position.z = -340 - Math.random() * 60;
        rock.position.x = (Math.random() * 2 - 1) * BOUNDS_X * 1.4;
        rock.position.y = (Math.random() * 2 - 1) * BOUNDS_Y * 1.4;
      }
      if (!this.landing && rock.position.distanceTo(this.ship.position) < 2.1) {
        sfx.bump();
        this.shake = 0.5;
        this.speed = 0.4;
        rock.position.z = -340;
      }
    }
    for (const bitGroup of this.bits) {
      bitGroup.position.z += travel;
      bitGroup.rotation.y += dt * 3;
      if (bitGroup.position.z > 12) {
        bitGroup.position.z = -340 - Math.random() * 60;
        bitGroup.position.x = (Math.random() * 2 - 1) * BOUNDS_X;
        bitGroup.position.y = (Math.random() * 2 - 1) * BOUNDS_Y;
      }
      if (!this.landing && bitGroup.position.distanceTo(this.ship.position) < 2.4) {
        sfx.collect();
        ui.addStarBits(1);
        ui.toast('⭐ +1 Star Bit!');
        bitGroup.position.z = -340 - Math.random() * 60;
      }
    }

    // destination approach
    const z = -700 + this.progress * 620;
    this.planet.position.z = Math.min(z, -55);
    this.planet.rotation.y += dt * 0.1;

    if (this.progress >= 1 && !this.landing) this.startLanding();

    if (this.landing) {
      this.landT += dt;
      const k = Math.min(1, this.landT / 3);
      this.ship.position.lerp(new THREE.Vector3(0, 0, -30), dt * 0.8);
      this.ship.rotation.z = THREE.MathUtils.lerp(this.ship.rotation.z, 0, dt * 4);
      this.ship.scale.setScalar(1 - k * 0.55);
      if (this.landT > 2.2 && !this.fading) {
        this.fading = true;
        this.finish();
      }
    }

    // camera follow + shake
    this.shake = Math.max(0, this.shake - dt);
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, this.ship.position.x * 0.6 + sx, dt * 5);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, 3.2 + this.ship.position.y * 0.5 + sy, dt * 5);
    this.camera.lookAt(this.ship.position.x * 0.8, this.ship.position.y * 0.8, -20);
  }

  startLanding() {
    this.landing = true;
    this.landT = 0;
    sfx.land();
    ui.setObjective(`🪐 Landing on ${this.destName}...`);
  }

  async finish() {
    await ui.fade(true);
    this.done = true;
    ui.setObjective('');
    this.removeControls();
    this.resolve?.();
  }

  /** Runs the flight; resolves once landed (screen is faded to black). */
  run() {
    return new Promise((resolve) => { this.resolve = resolve; });
  }

  dispose() {
    this.removeControls();
    this.scene.traverse((o) => {
      o.geometry?.dispose?.();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose?.());
    });
  }
}

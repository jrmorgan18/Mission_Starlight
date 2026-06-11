// Planet diorama: a small explorable 3D scene. The cadet walks where you tap;
// tapping a marked character/object walks over and triggers its story moment.
import * as THREE from 'three';
import { makeGround, makeStarfield, makeAstronaut, makeMarker, addSceneLights, animateProps, makeShip } from '../world/builders.js';
import { sfx } from '../audio.js';

const SKY = {
  moon:    { bg: 0x06070f, fog: 0x06070f, lights: { sky: 0xaab4ff, ground: 0x222230, intensity: 3 } },
  mars:    { bg: 0xc77b4a, fog: 0xc77b4a, lights: { sky: 0xffd0a8, ground: 0x55281a, sunColor: 0xffd9b0, intensity: 2.6 } },
  europa:  { bg: 0x1a2438, fog: 0x1a2438, lights: { sky: 0xbfdcff, ground: 0x16202e, intensity: 2.2 } },
  saturn:  { bg: 0x2a2138, fog: 0x2a2138, lights: { sky: 0xffe9b8, ground: 0x2a2138, intensity: 2.4 } },
  pluto:   { bg: 0x0c1222, fog: 0x0c1222, lights: { sky: 0x9ab8d8, ground: 0x0c1222, intensity: 1.8 } },
  planet9: { bg: 0x050310, fog: 0x050310, lights: { sky: 0x6a55b0, ground: 0x050310, intensity: 1.2 } },
  nebula:  { bg: 0x1c0f33, fog: 0x2a1545, lights: { sky: 0xff9ec8, ground: 0x1c0f33, intensity: 2 } },
  observatory: { bg: 0x0a1228, fog: 0x0a1228, lights: { sky: 0xaac8ff, ground: 0x101828, intensity: 2 } }
};

export class PlanetScene {
  constructor(game, key) {
    this.game = game;
    this.key = key;
    const cfg = SKY[key] || SKY.moon;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(cfg.bg);
    this.scene.fog = new THREE.Fog(cfg.fog, 30, 85);

    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);
    this.camera.position.set(0, 6.5, 16);
    this.camera.lookAt(0, 2.5, 0);

    addSceneLights(this.scene, cfg.lights);
    const stars = makeStarfield(this.game.lowDetail ? 350 : 800, 320);
    stars.position.y = 40;
    this.scene.add(stars);

    this.ground = makeGround(key);
    this.scene.add(this.ground);

    this.hero = makeAstronaut();
    this.hero.position.set(0, 0, 6);
    this.scene.add(this.hero);

    // the parked ship, for scenery and for leaving
    this.ship = makeShip();
    this.ship.scale.setScalar(1.4);
    this.ship.position.set(7.5, 0.8, 7.5);
    this.ship.rotation.y = -0.7;
    this.scene.add(this.ship);

    this.walkTarget = null;
    this.interactives = new Map();   // id -> { obj, marker, pending }
    this.tapEnabled = true;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.onTap = (e) => this.handleTap(e);
    this.game.renderer.domElement.addEventListener('pointerdown', this.onTap);
  }

  /** Add any object; optionally make it tappable with id. */
  place(obj, x, z, { id = null, ry = 0 } = {}) {
    obj.position.x = x;
    obj.position.z = z;
    obj.rotation.y = ry;
    this.scene.add(obj);
    if (id) this.interactives.set(id, { obj, marker: null, pending: null });
    return obj;
  }

  /** Show a "!" marker over an interactive and resolve when the hero reaches it. */
  waitInteract(id) {
    const item = this.interactives.get(id);
    if (!item) return Promise.resolve();
    if (!item.marker) {
      item.marker = makeMarker();
      item.marker.position.set(item.obj.position.x, 3.1, item.obj.position.z);
      this.scene.add(item.marker);
    }
    return new Promise((resolve) => { item.pending = resolve; });
  }

  clearMarker(id) {
    const item = this.interactives.get(id);
    if (item?.marker) {
      this.scene.remove(item.marker);
      item.marker = null;
    }
  }

  uiBlocked() {
    return !!(document.getElementById('dialogue') || document.getElementById('question-panel') ||
              document.getElementById('journal') || document.getElementById('parent-zone') ||
              document.querySelector('.screen'));
  }

  handleTap(e) {
    if (!this.tapEnabled || this.uiBlocked() || this.game.activeScene !== this) return;
    const r = this.game.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // interactive objects first
    for (const [id, item] of this.interactives) {
      const hits = this.raycaster.intersectObject(item.obj, true);
      const markerHit = item.marker && this.raycaster.intersectObject(item.marker).length;
      if (hits.length || markerHit) {
        sfx.tap();
        this.walkTo(item.obj.position.x, item.obj.position.z, () => {
          if (item.pending) {
            const resolve = item.pending;
            item.pending = null;
            this.clearMarker(id);
            resolve();
          }
        });
        return;
      }
    }
    // otherwise walk to the tapped ground point
    const hit = this.raycaster.intersectObject(this.ground);
    if (hit.length) {
      const p = hit[0].point;
      const d = Math.hypot(p.x, p.z);
      if (d < 24) {
        sfx.tap();
        this.walkTo(p.x, p.z);
      }
    }
  }

  /** Programmatic version of tapping an interactive — used by automated tests. */
  debugTap(id) {
    const item = this.interactives.get(id);
    if (!item) return false;
    this.walkTo(item.obj.position.x, item.obj.position.z, () => {
      if (item.pending) {
        const resolve = item.pending;
        item.pending = null;
        this.clearMarker(id);
        resolve();
      }
    });
    return true;
  }

  walkTo(x, z, onArrive = null) {
    // stop a step short of the destination so we don't stand inside characters
    const dx = x - this.hero.position.x, dz = z - this.hero.position.z;
    const len = Math.hypot(dx, dz);
    const stop = onArrive ? Math.min(1.8, len) : 0;
    this.walkTarget = {
      x: x - (len ? (dx / len) * stop : 0),
      z: z - (len ? (dz / len) * stop : 0),
      onArrive
    };
  }

  update(dt, t) {
    animateProps(this.scene, t);
    this.scene.traverse((o) => o.userData.update && o.userData.update(dt, t));

    // hero walking
    if (this.walkTarget) {
      const wt = this.walkTarget;
      const dx = wt.x - this.hero.position.x;
      const dz = wt.z - this.hero.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.15) {
        this.hero.position.y = 0;
        const cb = wt.onArrive;
        this.walkTarget = null;
        cb?.();
      } else {
        const sp = 6 * dt;
        this.hero.position.x += (dx / d) * Math.min(sp, d);
        this.hero.position.z += (dz / d) * Math.min(sp, d);
        this.hero.rotation.y = Math.atan2(dx, dz);
        this.hero.position.y = Math.abs(Math.sin(t * 10)) * 0.18;   // little moon-bounce
      }
    }

    // gentle camera follow
    const targetX = this.hero.position.x * 0.4;
    const targetZ = 16 + this.hero.position.z * 0.25;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetX, dt * 2);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, dt * 2);
    this.camera.lookAt(this.hero.position.x * 0.5, 2.5, this.hero.position.z * 0.3);
  }

  dispose() {
    this.game.renderer.domElement.removeEventListener('pointerdown', this.onTap);
    this.scene.traverse((o) => {
      o.geometry?.dispose?.();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose?.());
    });
  }
}

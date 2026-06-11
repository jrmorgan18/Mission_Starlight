// Minigames. Each is an async function that resolves when the player wins.
// None of them can be failed permanently — wrong moves just bounce off.
import * as THREE from 'three';
import { makeTextSprite, makeGlowSprite, makeStarfield, makeAlien, addSceneLights, makeCrystal, makeShard } from '../world/builders.js';
import * as ui from '../ui/ui.js';
import { sfx } from '../audio.js';

/** Wait until the hero reaches ANY of the listed interactives; resolves its id. */
export function tapAny(scene, ids) {
  return new Promise((resolve) => {
    for (const id of ids) {
      const item = scene.interactives.get(id);
      if (!item) continue;
      if (!item.marker) {
        item.marker = makeGlowSprite(0xffd95c, 1.6);
        item.marker.position.set(item.obj.position.x, 3, item.obj.position.z);
        scene.scene.add(item.marker);
        item.marker.userData.marker = true;
      }
      item.pending = () => {
        for (const otherId of ids) {
          const other = scene.interactives.get(otherId);
          if (other) other.pending = null;
        }
        resolve(id);
      };
    }
  });
}

/* ============ Moon: Crater Hop ============
   Numbered pads — hop on them in counting order. */
export async function craterHop(scene, sequence) {
  const pads = [];
  const positions = [];
  const n = sequence.length;
  for (let i = 0; i < n; i++) {                           // arc of pads in front of the hero
    const a = Math.PI * 0.15 + (i / (n - 1)) * Math.PI * 0.7;
    positions.push([Math.cos(a) * 9.5, -Math.sin(a) * 6.5 - 1]);
  }
  // shuffle which pad gets which number
  const order = [...sequence].sort(() => Math.random() - 0.5);
  order.forEach((num, i) => {
    const pad = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.45, 0.4, 12),
      new THREE.MeshStandardMaterial({ color: 0x5a5a6e, flatShading: true })
    );
    disc.position.y = 0.2;
    pad.add(disc);
    const label = makeTextSprite(String(num), { size: 84, color: '#ffd95c' });
    label.position.y = 1.7;
    pad.add(label);
    pad.userData.num = num;
    pad.userData.disc = disc;
    scene.place(pad, positions[i][0], positions[i][1], { id: 'pad-' + num });
    pads.push(pad);
  });

  for (let step = 0; step < sequence.length; step++) {
    const want = sequence[step];
    ui.setObjective(`🦘 Hop to ${want}!`);
    for (;;) {
      const id = await tapAny(scene, sequence.slice(step).map((x) => 'pad-' + x));
      const got = Number(id.split('-')[1]);
      if (got === want) {
        sfx.collect();
        const pad = pads.find((p) => p.userData.num === got);
        pad.userData.disc.material.color.set(0x47b96f);
        pad.userData.disc.material.emissive = new THREE.Color(0x1d5c38);
        scene.clearMarker(id);
        scene.interactives.delete(id);
        break;
      }
      sfx.wrong();
      ui.toast(`Count carefully... ${want} comes next!`);
    }
  }
  ui.setObjective('');
  sfx.fanfare();
  return pads;
}

/* ============ Mars: collect scattered parts ============ */
export async function collectParts(scene, partIds, label) {
  let remaining = [...partIds];
  while (remaining.length) {
    ui.setObjective(`🔧 ${label}: ${partIds.length - remaining.length}/${partIds.length} found`);
    const id = await tapAny(scene, remaining);
    sfx.collect();
    const item = scene.interactives.get(id);
    scene.clearMarker(id);
    if (item) scene.scene.remove(item.obj);
    scene.interactives.delete(id);
    remaining = remaining.filter((x) => x !== id);
    ui.toast(`🔧 Found one! ${remaining.length} to go`);
  }
  ui.setObjective('');
  sfx.fanfare();
}

/* ============ Europa: Ice Drill ============
   Drill the glowing ice mounds; the shard hides under one of them. */
export async function iceDrill(scene, mounds, shardIndex) {
  let found = false;
  let drilled = 0;
  while (!found) {
    ui.setObjective('🧊 Tap a glowing ice mound to drill!');
    const remaining = mounds.filter((m) => !m.userData.drilled).map((m) => m.userData.id);
    const id = await tapAny(scene, remaining);
    const mound = mounds.find((m) => m.userData.id === id);
    mound.userData.drilled = true;
    drilled++;
    scene.clearMarker(id);
    scene.interactives.delete(id);

    // drill "animation": mound sinks
    sfx.thrust();
    const start = mound.position.y;
    await animate(900, (k) => { mound.position.y = start - k * 1.4; });

    if (mound.userData.isShard) {
      found = true;
      sfx.shard();
    } else {
      sfx.collect();
      const crystal = makeCrystal(0x5ce8ff, 1.4);
      crystal.position.set(mound.position.x, 0, mound.position.z);
      scene.scene.add(crystal);
      ui.toast('💠 Pretty ice crystal! But no shard... keep drilling!');
    }
  }
  ui.setObjective('');
}

/* ============ Pluto: Comet Tag ============
   Whizzer the comet swoops around — tap it 4 times to slow it down. */
export function cometTag(scene, game) {
  return new Promise((resolve) => {
    const comet = new THREE.Group();
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.8, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xbfe8ff, emissive: 0x5ce8ff, emissiveIntensity: 1.6, flatShading: true })
    );
    comet.add(head, makeGlowSprite(0x5ce8ff, 4));
    const tail = makeGlowSprite(0x9ad4ff, 2.6);
    tail.position.set(0, 0, 2.2);
    comet.add(tail);
    scene.scene.add(comet);

    let hits = 0;
    const NEED = 4;
    let t0 = Math.random() * 10;
    let speed = 0.9;
    ui.setObjective(`☄️ Tap Whizzer the comet! 0/${NEED}`);

    scene.tapEnabled = false;   // taps go to the comet, not walking
    const ray = new THREE.Raycaster();
    const pt = new THREE.Vector2();
    // generous touch target for small fingers
    head.geometry.computeBoundingSphere();

    const onTap = (e) => {
      const r = game.renderer.domElement.getBoundingClientRect();
      pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(pt, scene.camera);
      const d = ray.ray.distanceToPoint(comet.position);
      if (d < 2.6) {
        hits++;
        speed += 0.45;
        sfx.collect();
        ui.toast(hits < NEED ? `☄️ Got it! ${hits}/${NEED}` : '☄️ Whizzer is dizzy!');
        ui.setObjective(hits < NEED ? `☄️ Tap Whizzer the comet! ${hits}/${NEED}` : '');
        if (hits >= NEED) {
          game.renderer.domElement.removeEventListener('pointerdown', onTap);
          scene.tapEnabled = true;
          comet.userData.update = (dt, t) => {           // settle near the hero
            comet.position.lerp(new THREE.Vector3(2, 2.4, 2), dt * 2);
          };
          sfx.fanfare();
          resolve(comet);
        }
      } else {
        sfx.tap();
      }
    };
    game.renderer.domElement.addEventListener('pointerdown', onTap);

    comet.userData.update = (dt, t) => {                  // swooping figure-eight
      const k = t * speed + t0;
      comet.position.set(Math.sin(k) * 10, 3.2 + Math.sin(k * 2.3) * 1.8, Math.cos(k * 0.7) * 7 - 2);
    };
  });
}

/* ============ Saturn: Ring Surf ============
   A lane-runner through Saturn's rings. Steer into the gates showing the
   right skip-count numbers. Own 3D scene. */
export class RingSurfScene {
  constructor(game, sequence) {
    this.game = game;
    this.sequence = sequence;     // e.g. [5,10,15,20,25]
    this.idx = 0;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2a2138);
    this.scene.fog = new THREE.FogExp2(0x2a2138, 0.012);
    this.camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 600);
    this.camera.position.set(0, 4, 9);
    addSceneLights(this.scene, { sky: 0xffe9b8, ground: 0x2a2138, intensity: 2.4 });
    this.scene.add(makeStarfield(this.game.lowDetail ? 300 : 700, 350));

    // Saturn looming on the horizon
    const saturn = new THREE.Mesh(
      new THREE.SphereGeometry(26, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0xe8d8a8, roughness: 1 })
    );
    saturn.position.set(-30, 14, -160);
    this.scene.add(saturn);

    // the surf lane: a sparkly ring plane
    const lane = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 400),
      new THREE.MeshStandardMaterial({ color: 0xd8c894, transparent: true, opacity: 0.35, roughness: 1 })
    );
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(0, -0.5, -150);
    this.scene.add(lane);
    for (let i = 0; i < (this.game.lowDetail ? 30 : 80); i++) {
      const chunk = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.2 + Math.random() * 0.5, 0),
        new THREE.MeshStandardMaterial({ color: 0xe8e2d4, flatShading: true })
      );
      chunk.position.set((Math.random() - 0.5) * 30, -0.2 + Math.random() * 0.5, -Math.random() * 320);
      this.scene.add(chunk);
    }

    this.surfer = makeAlien('zip');
    this.surfer.scale.setScalar(1.1);
    this.scene.add(this.surfer);
    this.lane = 0;                 // -1, 0, 1
    this.gates = [];
    this.nextGateZ = -70;
    this.spawnWave();

    this.onTap = (e) => {
      const x = e.clientX / innerWidth;
      this.lane = x < 0.34 ? -1 : x > 0.66 ? 1 : 0;
      sfx.tap();
    };
    this.onKeyTap = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') this.lane = Math.max(-1, this.lane - 1);
      if (k === 'arrowright' || k === 'd') this.lane = Math.min(1, this.lane + 1);
    };
    game.renderer.domElement.addEventListener('pointerdown', this.onTap);
    addEventListener('keydown', this.onKeyTap);
  }

  spawnWave() {
    const want = this.sequence[this.idx];
    const decoys = [want + 1, want - 1, want + 2, want + 10, Math.max(1, want - 3)].sort(() => Math.random() - 0.5);
    const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
    const values = [want, decoys[0], decoys[1]];
    const wave = [];
    lanes.forEach((laneIdx, i) => {
      const gate = new THREE.Group();
      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.9, 0.18, 8, 24),
        new THREE.MeshStandardMaterial({ color: values[i] === want ? 0xffd95c : 0x9aa4c8, emissive: values[i] === want ? 0x806a20 : 0x222848, flatShading: true })
      );
      gate.add(ringMesh);
      const label = makeTextSprite(String(values[i]), { size: 90, color: '#ffffff' });
      gate.add(label);
      gate.position.set(laneIdx * 5, 2, this.nextGateZ);
      gate.userData.value = values[i];
      gate.userData.want = want;
      this.scene.add(gate);
      wave.push(gate);
    });
    this.gates.push(wave);
    ui.setObjective(`🏄 Counting by ${this.sequence[1] - this.sequence[0]}s — surf through ${want}!`);
  }

  update(dt, t) {
    const targetX = this.lane * 5;
    this.surfer.position.x = THREE.MathUtils.lerp(this.surfer.position.x, targetX, dt * 7);
    this.surfer.position.y = 1 + Math.sin(t * 4) * 0.2;
    this.surfer.rotation.z = (targetX - this.surfer.position.x) * -0.06;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, this.surfer.position.x * 0.6, dt * 4);
    this.camera.lookAt(this.surfer.position.x * 0.7, 1.5, -12);

    const speed = 26 * dt;
    for (const wave of this.gates) {
      for (const gate of wave) gate.position.z += speed;
    }

    const wave = this.gates[0];
    if (wave && wave[0].position.z > 0) {                 // passing the wave now
      const hit = wave.find((g) => Math.abs(g.position.x - this.surfer.position.x) < 2.5);
      const want = wave[0].userData.want;
      if (hit && hit.userData.value === want) {
        sfx.correct();
        ui.toast(`🏄 ${want}!`, true);
        this.idx++;
      } else {
        sfx.bump();
        ui.toast(`Oops! Find ${want} — count it out!`);
      }
      wave.forEach((g) => this.scene.remove(g));
      this.gates.shift();
      if (this.idx >= this.sequence.length) {
        this.finish();
        return;
      }
      this.nextGateZ = -90;
      this.spawnWave();
    }
  }

  finish() {
    sfx.fanfare();
    ui.setObjective('');
    this.game.renderer.domElement.removeEventListener('pointerdown', this.onTap);
    removeEventListener('keydown', this.onKeyTap);
    this.resolve?.();
  }

  run() { return new Promise((resolve) => { this.resolve = resolve; }); }

  dispose() {
    this.game.renderer.domElement.removeEventListener('pointerdown', this.onTap);
    removeEventListener('keydown', this.onKeyTap);
    this.scene.traverse((o) => {
      o.geometry?.dispose?.();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose?.());
    });
  }
}

/* ============ Planet Nine: The Blink Comparison ============
   How astronomers really hunt: two photos of the same sky, taken nights apart,
   blink back and forth. Stars hold still — find the dot that MOVES. */
export function blinkComparison(round = 1) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'screen dim';
    wrap.style.zIndex = 65;

    const title = document.createElement('div');
    title.style.cssText = 'font-size:clamp(17px,3vw,24px);font-weight:900;color:#5ce8ff;text-align:center;padding:0 20px;';
    title.textContent = `📷 Night 1 ... 📷 Night 4 — tap the dot that MOVES! (Photo ${round} of 3)`;
    wrap.appendChild(title);

    const canvas = document.createElement('canvas');
    canvas.id = 'blink-canvas';
    const W = Math.min(640, Math.floor(innerWidth * 0.72));
    const H = Math.min(380, Math.floor(innerHeight * 0.55));
    canvas.width = W; canvas.height = H;
    canvas.style.cssText = 'border:3px solid #4a55c0;border-radius:14px;background:#04050f;touch-action:manipulation;';
    wrap.appendChild(canvas);

    const note = document.createElement('div');
    note.className = 'small-note';
    note.textContent = 'The pictures swap automatically, just like at the Rubin Observatory.';
    wrap.appendChild(note);

    document.getElementById('ui').appendChild(wrap);
    const ctx = canvas.getContext('2d');

    // fixed stars
    const starCount = 40 + round * 25;
    const stars = Array.from({ length: starCount }, () => ({
      x: 14 + Math.random() * (W - 28),
      y: 14 + Math.random() * (H - 28),
      r: 1 + Math.random() * 2.2,
      a: 0.5 + Math.random() * 0.5
    }));
    // the wanderer: fainter and subtler each round
    const wanderer = {
      x: W * (0.25 + Math.random() * 0.5),
      y: H * (0.25 + Math.random() * 0.5),
      dx: (26 - round * 5) * (Math.random() < 0.5 ? -1 : 1),
      dy: (16 - round * 3) * (Math.random() < 0.5 ? -1 : 1),
      r: 2.6 - round * 0.35
    };

    let frame = 0;
    let solved = false;
    const draw = () => {
      ctx.fillStyle = '#04050f';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#cfd8ff';
      for (const st of stars) {
        ctx.globalAlpha = st.a;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#ffe9b8';
      const wx = wanderer.x + (frame ? wanderer.dx : 0);
      const wy = wanderer.y + (frame ? wanderer.dy : 0);
      ctx.beginPath(); ctx.arc(wx, wy, wanderer.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#5ce8ff';
      ctx.font = '700 15px Trebuchet MS';
      ctx.fillText(frame ? '📷 Night 4' : '📷 Night 1', 12, 22);
      if (solved) {
        ctx.strokeStyle = '#5cff9d';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(wx, wy, 16, 0, Math.PI * 2); ctx.stroke();
      }
    };
    draw();
    const blink = setInterval(() => { frame = 1 - frame; draw(); }, 800);

    canvas.addEventListener('pointerdown', (e) => {
      if (solved) return;
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      const y = ((e.clientY - r.top) / r.height) * H;
      const wx = wanderer.x + (frame ? wanderer.dx : 0);
      const wy = wanderer.y + (frame ? wanderer.dy : 0);
      const distNow = Math.hypot(x - wx, y - wy);
      const distOther = Math.hypot(x - (wanderer.x + (frame ? 0 : wanderer.dx)), y - (wanderer.y + (frame ? 0 : wanderer.dy)));
      if (Math.min(distNow, distOther) < 24) {
        solved = true;
        sfx.shard();
        draw();
        title.textContent = '🎉 You found the wanderer! Stars stay still — planets move!';
        setTimeout(() => { clearInterval(blink); wrap.remove(); resolve(); }, 1800);
      } else {
        sfx.wrong();
        note.textContent = 'That one held still — watch for the dot that JUMPS when the photo swaps!';
      }
    });
  });
}

/* ============ shared helpers ============ */

export function animate(ms, step) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      step(k);
      if (k < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

/** Drop a glittering shard into the scene and have the hero collect it. */
export async function shardPickup(scene) {
  const shard = makeShard();
  scene.place(shard, 0, -3, { id: 'the-shard' });
  await scene.waitInteract('the-shard');
  scene.scene.remove(shard);
  scene.interactives.delete('the-shard');
}

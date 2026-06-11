// 3D construction kit: procedural planets, ships, characters, and props built
// from primitives + canvas textures. No external model or texture files needed,
// which keeps the game tiny and fully offline.
import * as THREE from 'three';

function rand(min, max) { return min + Math.random() * (max - min); }

/* ---------------- procedural planet textures ---------------- */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function speckle(ctx, w, h, color, n, rMin, rMax, alpha = 0.5) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, rand(rMin, rMax), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function bands(ctx, w, h, colors, wobble = 18) {
  const n = colors.length;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[i];
    const y0 = (h / n) * i;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= w; x += 16) {
      ctx.lineTo(x, y0 + Math.sin(x / 53 + i * 2.1) * wobble);
    }
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  }
}

const TEXTURE_RECIPES = {
  moon(ctx, w, h) {
    ctx.fillStyle = '#b9b9c2'; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, '#8e8e9a', 90, 4, 26, 0.55);
    speckle(ctx, w, h, '#d8d8e0', 70, 2, 10, 0.5);
    speckle(ctx, w, h, '#6f6f7c', 40, 2, 8, 0.5);
  },
  mars(ctx, w, h) {
    ctx.fillStyle = '#c1502c'; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, '#8f3018', 60, 6, 30, 0.45);
    speckle(ctx, w, h, '#e07a45', 80, 3, 14, 0.5);
    ctx.globalAlpha = 0.7; ctx.fillStyle = '#e8e4da';                       // polar cap
    ctx.beginPath(); ctx.ellipse(w / 2, 10, w / 3, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  },
  europa(ctx, w, h) {
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b06a4a'; ctx.lineWidth = 2; ctx.globalAlpha = 0.6;  // ice cracks
    for (let i = 0; i < 36; i++) {
      ctx.beginPath();
      let x = Math.random() * w, y = Math.random() * h;
      ctx.moveTo(x, y);
      for (let j = 0; j < 5; j++) { x += rand(-90, 90); y += rand(-40, 40); ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    speckle(ctx, w, h, '#cfe4ec', 50, 3, 12, 0.4);
  },
  jupiter(ctx, w, h) {
    bands(ctx, w, h, ['#d8b48a', '#b07a4e', '#e8d4b0', '#c08a5a', '#d8b48a', '#a06a42', '#e0c8a0', '#b8845a']);
    ctx.fillStyle = '#c1502c'; ctx.globalAlpha = 0.85;                      // great red spot
    ctx.beginPath(); ctx.ellipse(w * 0.7, h * 0.62, 40, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  },
  saturn(ctx, w, h) {
    bands(ctx, w, h, ['#e8d8a8', '#d8c088', '#f0e0b8', '#ccb078', '#e8d8a8', '#d8c894'], 10);
  },
  pluto(ctx, w, h) {
    ctx.fillStyle = '#c8b8a8'; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, '#8a7868', 60, 5, 24, 0.5);
    ctx.fillStyle = '#efe6d8'; ctx.globalAlpha = 0.95;                      // the heart!
    const cx = w * 0.5, cy = h * 0.58, s = 42;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.9);
    ctx.bezierCurveTo(cx - s * 1.6, cy - s * 0.4, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.35);
    ctx.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.6, cy - s * 0.4, cx, cy + s * 0.9);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  planet9(ctx, w, h) {
    ctx.fillStyle = '#241a3e'; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, '#3a2a5e', 70, 6, 30, 0.6);
    speckle(ctx, w, h, '#161028', 60, 4, 20, 0.6);
    speckle(ctx, w, h, '#5a4490', 30, 2, 8, 0.5);
  },
  earth(ctx, w, h) {
    ctx.fillStyle = '#2a6fc8'; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, '#3a9a5c', 26, 14, 42, 0.95);
    speckle(ctx, w, h, '#ffffff', 50, 6, 20, 0.45);
  },
  sun(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffd95c'); g.addColorStop(0.5, '#ffb02e'); g.addColorStop(1, '#ffd95c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, '#ff8c1a', 60, 6, 24, 0.5);
  }
};

const textureCache = {};
export function planetTexture(key) {
  if (textureCache[key]) return textureCache[key];
  const [canvas, ctx] = makeCanvas(512, 256);
  (TEXTURE_RECIPES[key] || TEXTURE_RECIPES.moon)(ctx, 512, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache[key] = tex;
  return tex;
}

/* ---------------- planets & space ---------------- */

export function makePlanet(key, radius = 1) {
  const group = new THREE.Group();
  const isSun = key === 'sun';
  const mat = isSun
    ? new THREE.MeshBasicMaterial({ map: planetTexture(key) })
    : new THREE.MeshStandardMaterial({ map: planetTexture(key), roughness: 0.95, metalness: 0 });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), mat);
  group.add(sphere);
  group.userData.sphere = sphere;

  if (key === 'saturn') {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 1.45, radius * 2.3, 64),
      new THREE.MeshStandardMaterial({ color: 0xd8c894, side: THREE.DoubleSide, transparent: true, opacity: 0.85, roughness: 1 })
    );
    ring.rotation.x = Math.PI / 2.25;
    group.add(ring);
  }
  if (isSun) {
    group.add(makeGlowSprite(0xffc24a, radius * 5.2));
    const light = new THREE.PointLight(0xfff2cc, 2200, 0, 1.6);
    group.add(light);
  }
  return group;
}

export function makeGlowSprite(color, size) {
  const [canvas, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  const c = new THREE.Color(color);
  g.addColorStop(0, `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},0.85)`);
  g.addColorStop(0.4, `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},0.25)`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.setScalar(size);
  return sprite;
}

export function makeStarfield(count = 1400, radius = 900) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [new THREE.Color(0xffffff), new THREE.Color(0xbfdcff), new THREE.Color(0xffe9b8), new THREE.Color(0xffc9c9)];
  for (let i = 0; i < count; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(radius * rand(0.5, 1));
    positions.set([v.x, v.y, v.z], i * 3);
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, vertexColors: true, sizeAttenuation: false }));
}

/* ---------------- the player's ship ---------------- */

export function makeShip() {
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf5, flatShading: true, roughness: 0.5 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff7b3a, flatShading: true, roughness: 0.5 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.5, 4, 10), hullMat);
  body.rotation.x = Math.PI / 2;
  ship.add(body);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 10), accentMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -1.55;
  ship.add(nose);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0x5ce8ff, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.9 })
  );
  dome.position.set(0, 0.45, -0.45);
  ship.add(dome);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.8), accentMat);
    wing.position.set(side * 0.95, -0.1, 0.45);
    wing.rotation.z = side * -0.18;
    ship.add(wing);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 6), hullMat);
    fin.position.set(side * 1.5, 0.05, 0.5);
    ship.add(fin);
  }

  const engineGlow = makeGlowSprite(0x5ce8ff, 1.4);
  engineGlow.position.z = 1.45;
  ship.add(engineGlow);
  ship.userData.engineGlow = engineGlow;
  return ship;
}

/* ---------------- characters ---------------- */

function eye(x, y, z, r = 0.09) {
  const e = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), new THREE.MeshBasicMaterial({ color: 0x10141f }));
  e.position.set(x, y, z);
  return e;
}

export function makeBolt() {
  const bot = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xffd95c, flatShading: true, roughness: 0.4, metalness: 0.3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.7, 10), metal);
  body.position.y = 0.55;
  bot.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), metal);
  head.position.y = 1.15;
  bot.add(head);
  head.add(eye(-0.12, 0.05, 0.27), eye(0.12, 0.05, 0.27));
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6), metal);
  antenna.position.y = 1.55;
  bot.add(antenna);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshStandardMaterial({ color: 0x5ce8ff, emissive: 0x5ce8ff, emissiveIntensity: 2 }));
  tip.position.y = 1.73;
  bot.add(tip);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.34, 3, 6), metal);
    arm.position.set(side * 0.48, 0.6, 0);
    arm.rotation.z = side * 0.5;
    bot.add(arm);
  }
  bot.userData.bobs = true;
  return bot;
}

export function makeAstronaut(suitColor = 0xf0f3ff) {
  const person = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({ color: suitColor, flatShading: true, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.55, 4, 8), suit);
  body.position.y = 0.62;
  person.add(body);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), suit);
  helmet.position.y = 1.28;
  person.add(helmet);
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 8, -Math.PI / 3, (Math.PI * 2) / 3, Math.PI / 4, Math.PI / 2.2),
    new THREE.MeshStandardMaterial({ color: 0x5ce8ff, roughness: 0.15, metalness: 0.3 })
  );
  visor.position.y = 1.28;
  person.add(visor);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.2), new THREE.MeshStandardMaterial({ color: 0xb8c0d4, flatShading: true }));
  pack.position.set(0, 0.78, 0.3);
  person.add(pack);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.4, 3, 6), suit);
    arm.position.set(side * 0.42, 0.72, 0);
    arm.rotation.z = side * 0.35;
    person.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.32, 3, 6), suit);
    leg.position.set(side * 0.15, 0.18, 0);
    person.add(leg);
  }
  return person;
}

export function makeLuma(scale = 1) {
  const star = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.4 * scale, 1),
    new THREE.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffd95c, emissiveIntensity: 2.4, flatShading: true })
  );
  star.add(core);
  star.add(makeGlowSprite(0xffd95c, 2.6 * scale));
  const light = new THREE.PointLight(0xffe9a8, 30 * scale, 18);
  star.add(light);
  star.userData.core = core;
  star.userData.bobs = true;
  return star;
}

export function makeAlien(kind) {
  const g = new THREE.Group();
  if (kind === 'rusty') {                       // mars rover
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.8), new THREE.MeshStandardMaterial({ color: 0xc8cdd8, flatShading: true }));
    body.position.y = 0.55;
    g.add(body);
    const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x8a8f9c }));
    mastPole.position.set(0.3, 1.05, 0);
    g.add(mastPole);
    const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.18), new THREE.MeshStandardMaterial({ color: 0xc8cdd8, flatShading: true }));
    headBox.position.set(0.3, 1.42, 0);
    headBox.add(eye(-0.08, 0, 0.1, 0.05), eye(0.08, 0, 0.1, 0.05));
    g.add(headBox);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.5), new THREE.MeshStandardMaterial({ color: 0x2a4f9c, flatShading: true }));
    panel.position.set(-0.2, 0.82, 0);
    g.add(panel);
    for (const x of [-0.4, 0, 0.4]) for (const z of [-0.45, 0.45]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0x3a3f4c, flatShading: true }));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.2, z);
      g.add(wheel);
    }
  } else if (kind === 'pip') {                  // europa squid-ling
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), new THREE.MeshStandardMaterial({ color: 0x9a6fe0, flatShading: true, roughness: 0.5 }));
    body.position.y = 0.85;
    body.scale.y = 1.2;
    body.add(eye(-0.16, 0.1, 0.38, 0.1), eye(0.16, 0.1, 0.38, 0.1));
    g.add(body);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x7e54c8, flatShading: true }));
      tent.position.set(Math.cos(a) * 0.26, 0.3, Math.sin(a) * 0.26);
      tent.rotation.x = Math.PI;
      g.add(tent);
    }
  } else if (kind === 'zip') {                  // saturn ring surfer
    const board = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.1, 4, 8), new THREE.MeshStandardMaterial({ color: 0x5ce8ff, flatShading: true }));
    board.rotation.z = Math.PI / 2;
    board.position.y = 0.25;
    board.scale.y = 0.3;
    g.add(board);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 4, 8), new THREE.MeshStandardMaterial({ color: 0x47b96f, flatShading: true }));
    body.position.y = 0.85;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0x5cd98f, flatShading: true }));
    head.position.y = 1.4;
    head.add(eye(-0.1, 0.05, 0.2), eye(0.1, 0.05, 0.2));
    g.add(head);
    for (const side of [-1, 1]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 5), new THREE.MeshStandardMaterial({ color: 0x47b96f }));
      ant.position.set(side * 0.12, 1.7, 0);
      ant.rotation.z = side * -0.4;
      g.add(ant);
    }
  } else if (kind === 'frost') {                // pluto frost sprite
    const body = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: 0xbfe8ff, flatShading: true, roughness: 0.2, emissive: 0x3a6a8e, emissiveIntensity: 0.4 })
    );
    body.position.y = 0.9;
    body.add(eye(-0.14, 0.08, 0.36), eye(0.14, 0.08, 0.36));
    g.add(body);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 7), new THREE.MeshStandardMaterial({ color: 0x9ed4f0, flatShading: true, transparent: true, opacity: 0.85 }));
    skirt.position.y = 0.35;
    g.add(skirt);
    g.userData.bobs = true;
  } else if (kind === 'stella') {               // observatory astronomer
    const p = makeAstronaut(0xd4a5ff);
    g.add(p);
  } else {                                      // generic green alien
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.5, 4, 8), new THREE.MeshStandardMaterial({ color: 0x5cd98f, flatShading: true }));
    body.position.y = 0.7;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshStandardMaterial({ color: 0x6fe8a0, flatShading: true }));
    head.position.y = 1.3;
    head.add(eye(-0.12, 0.06, 0.25), eye(0.12, 0.06, 0.25));
    g.add(head);
  }
  return g;
}

/* ---------------- terrain & props ---------------- */

const GROUND_COLORS = {
  moon: 0x9a9aa8, mars: 0xc1502c, europa: 0xdfe8ee, saturn: 0xe8d8a8,
  pluto: 0xc4d4e0, planet9: 0x2a2046, nebula: 0x3a2a5e, observatory: 0x4a4456
};

export function makeGround(key, size = 60) {
  const geo = new THREE.PlaneGeometry(size, size, 48, 48);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const d = Math.sqrt(x * x + y * y);
    const edge = Math.max(0, (d - size * 0.28) / (size * 0.22));        // rim rises at the edges
    pos.setZ(i, Math.sin(x * 0.35) * Math.cos(y * 0.3) * 0.35 + edge * edge * 2.2 + Math.random() * 0.12);
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: GROUND_COLORS[key] || 0x888899, flatShading: true, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  return ground;
}

export function makeRock(size = 1, color = 0x8a8a96) {
  const rock = new THREE.Mesh(
    new THREE.IcosahedronGeometry(size, 0),
    new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 })
  );
  rock.position.y = size * 0.5;
  rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
  return rock;
}

export function makeCrystal(color = 0x5ce8ff, height = 1) {
  const crystal = new THREE.Mesh(
    new THREE.ConeGeometry(0.22 * height, height, 5),
    new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.2, emissive: color, emissiveIntensity: 0.5, transparent: true, opacity: 0.92 })
  );
  crystal.position.y = height / 2;
  crystal.rotation.y = Math.random() * Math.PI;
  return crystal;
}

export function makeShard() {
  const shard = new THREE.Group();
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffd95c, emissiveIntensity: 2.2, flatShading: true })
  );
  gem.position.y = 1.1;
  shard.add(gem);
  shard.add(makeGlowSprite(0xffd95c, 3).translateY(1.1));
  const light = new THREE.PointLight(0xffe9a8, 18, 12);
  light.position.y = 1.2;
  shard.add(light);
  shard.userData.gem = gem;
  shard.userData.spins = true;
  return shard;
}

/** Floating "!" marker that screams TAP ME to a six-year-old. */
export function makeMarker(color = '#ffd95c') {
  const [canvas, ctx] = makeCanvas(64, 96);
  ctx.fillStyle = color;
  ctx.font = '900 80px Arial';
  ctx.textAlign = 'center';
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.fillText('!', 32, 76);
  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(0.8, 1.2, 1);
  sprite.userData.marker = true;
  return sprite;
}

export function makeTextSprite(text, { size = 42, color = '#ffffff', bg = null } = {}) {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.font = `900 ${size}px "Trebuchet MS", Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (bg) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(40, 24, 432, 80, 40);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(4, 1, 1);
  return sprite;
}

/** Standard lighting rig for planet dioramas. */
export function addSceneLights(scene, { sky = 0x8899ff, ground = 0x223344, sunColor = 0xfff2dd, intensity = 2.6 } = {}) {
  scene.add(new THREE.HemisphereLight(sky, ground, 0.9));
  const sun = new THREE.DirectionalLight(sunColor, intensity);
  sun.position.set(8, 14, 6);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x6688ff, 0.5);
  fill.position.set(-8, 6, -6);
  scene.add(fill);
  return sun;
}

/** Animate userData.bobs / userData.spins on a scene graph. Call every frame with elapsed time. */
export function animateProps(root, t) {
  root.traverse((obj) => {
    if (obj.userData.bobs) obj.position.y = (obj.userData.baseY ?? (obj.userData.baseY = obj.position.y)) + Math.sin(t * 2 + obj.id) * 0.12;
    if (obj.userData.spins) obj.rotation.y = t * 1.2;
    if (obj.userData.marker) obj.position.y = (obj.userData.baseY ?? (obj.userData.baseY = obj.position.y)) + Math.sin(t * 3) * 0.15;
  });
}

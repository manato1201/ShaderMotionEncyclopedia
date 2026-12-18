/* 舞台の小道具(傘・金床・気球・噴水の水盤・雪の地面と雪の松・色づいた木と落ち葉)。
   球や円すいを置くだけの代わりに、実物の部位を組んで作る。乱数は固定シード。 */
import * as THREE from "three";
import { rng } from "./math";
import { bushGeometry, pineGeometries, rockGeometry } from "./nature";

const std = (color: THREE.ColorRepresentation, roughness = 0.8, metalness = 0, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });

function cast<T extends THREE.Object3D>(o: T): T {
  o.traverse((m) => {
    if ((m as THREE.Mesh).isMesh) m.castShadow = m.receiveShadow = true;
  });
  return o;
}

/** 傘: 8 本の骨と、骨の間がたるむ布。石突きと曲がった柄 */
export function umbrella(color = "#b83a2f", radius = 0.95): THREE.Group {
  const g = new THREE.Group();
  const RIBS = 8;
  const at = (s: number, a: number): THREE.Vector3 => {
    const sag = Math.abs(Math.sin((a * RIBS) / 2)); // 骨の位置で 0、間で 1
    const r = radius * s * (1 - 0.07 * sag * s);
    const y = radius * 0.46 * (1 - s * s) + radius * 0.1 * sag * s * s * s - radius * 0.02 * sag * Math.sin(Math.PI * s);
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
  };
  const SEG = 128, RING = 16;
  const pos: number[] = [], col: number[] = [], index: number[] = [];
  const base = new THREE.Color(color);
  for (let j = 0; j <= RING; j++) {
    for (let i = 0; i <= SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const p = at(j / RING, a);
      pos.push(p.x, p.y, p.z);
      const panel = Math.floor(((i + 0.5) / SEG) * RIBS) % 2;
      const k = base.clone().multiplyScalar(panel ? 1 : 0.78);
      col.push(k.r, k.g, k.b);
    }
  }
  for (let j = 0; j < RING; j++) {
    for (let i = 0; i < SEG; i++) {
      const a = j * (SEG + 1) + i;
      index.push(a, a + 1, a + SEG + 1, a + 1, a + SEG + 2, a + SEG + 1);
    }
  }
  const cloth = new THREE.BufferGeometry();
  cloth.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  cloth.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  cloth.setIndex(index);
  cloth.computeVertexNormals();
  g.add(new THREE.Mesh(cloth, std("#ffffff", 0.38, 0, { vertexColors: true, side: THREE.DoubleSide })));
  const metal = std("#c9ccd2", 0.3, 0.9);
  for (let k = 0; k < RIBS; k++) {
    const a = (k / RIBS) * Math.PI * 2;
    const rib = new THREE.CatmullRomCurve3([0.02, 0.35, 0.7, 1.02].map((s) => at(s, a)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rib, 24, 0.008, 6), metal));
  }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 12), metal);
  tip.position.y = radius * 0.46 + 0.06;
  const top = radius * 0.46;
  const handle = new THREE.CatmullRomCurve3(
    [[0, top, 0], [0, -0.6, 0], [0, -1.55, 0], [0.02, -1.68, 0], [0.1, -1.72, 0], [0.18, -1.66, 0], [0.19, -1.58, 0]]
      .map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  g.add(tip, new THREE.Mesh(new THREE.TubeGeometry(handle, 80, 0.026, 10), std("#5a3a22", 0.45)));
  return cast(g);
}

/** 金床: 横から見た輪郭を押し出し、面取りする。上面の高さは topY */
export function anvil(topY: number): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.42, 0);
  s.lineTo(0.42, 0);
  s.quadraticCurveTo(0.4, 0.09, 0.26, 0.11);
  s.quadraticCurveTo(0.14, 0.2, 0.17, 0.32);
  s.quadraticCurveTo(0.2, 0.4, 0.46, 0.43);
  s.lineTo(0.48, 0.58);
  s.lineTo(-0.36, 0.58);
  s.quadraticCurveTo(-0.66, 0.56, -0.84, 0.49);
  s.quadraticCurveTo(-0.56, 0.42, -0.34, 0.4);
  s.quadraticCurveTo(-0.18, 0.36, -0.17, 0.28);
  s.quadraticCurveTo(-0.14, 0.17, -0.27, 0.11);
  s.quadraticCurveTo(-0.4, 0.09, -0.42, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 3, curveSegments: 20 });
  geo.translate(0, 0, -0.17);
  const body = new THREE.Mesh(geo, std("#4a4d55", 0.42, 0.85));
  body.position.y = topY - 0.6;
  // 切り株の台
  const h = Math.max(topY - 0.6, 0.05);
  const stump = new THREE.CylinderGeometry(0.44, 0.5, h, 28, 6);
  const p = stump.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.05 * Math.sin(a * 13) + 0.03 * Math.sin(a * 29 + p.getY(i) * 6);
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  stump.computeVertexNormals();
  const wood = new THREE.Mesh(stump, std("#4b3321", 0.9));
  wood.position.y = h / 2;
  g.add(body, wood);
  return cast(g);
}

/** 気球: 色分けした球皮、吊り索、籠。球皮の中心が原点 */
export function balloon(radius = 0.55): THREE.Group {
  const g = new THREE.Group();
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = -Math.PI / 2 + (i / 40) * Math.PI;
    const low = Math.max(-Math.sin(a), 0);
    profile.push(new THREE.Vector2(Math.max(radius * Math.cos(a) * (1 - 0.34 * low ** 1.6), 0.001) + (i < 4 ? radius * 0.12 : 0), radius * Math.sin(a) * (1 + 0.3 * low)));
  }
  const GORES = 16;
  const geo = new THREE.LatheGeometry(profile, GORES * 8).toNonIndexed();
  const p = geo.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const colors = ["#d8432f", "#f1e6cf", "#e8a531", "#f1e6cf"].map((c) => new THREE.Color(c));
  for (let i = 0; i < p.count; i += 3) {
    const a = Math.atan2(p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), p.getX(i) + p.getX(i + 1) + p.getX(i + 2));
    const c = colors[Math.floor(((a / (Math.PI * 2) + 1) % 1) * GORES) % colors.length]!;
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  }
  // 骨の間をわずかに膨らませる
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.035 * Math.abs(Math.sin((a * GORES) / 2));
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, std("#ffffff", 0.55, 0, { vertexColors: true, side: THREE.DoubleSide })));
  const rope = std("#8b7355", 0.9);
  const neck = -radius * 1.3, basketY = -radius * 1.85;
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const curve = new THREE.LineCurve3(
      new THREE.Vector3(Math.cos(a) * radius * 0.2, neck + 0.03, Math.sin(a) * radius * 0.2),
      new THREE.Vector3(Math.cos(a) * radius * 0.17, basketY + radius * 0.12, Math.sin(a) * radius * 0.17),
    );
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 2, 0.006, 5), rope));
  }
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.19, radius * 0.15, radius * 0.24, 4), std("#7a5230", 0.85));
  basket.position.y = basketY;
  basket.rotation.y = Math.PI / 4;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.19, 0.016, 8, 4), std("#3f2a18", 0.7));
  rim.rotation.set(Math.PI / 2, 0, 0);
  rim.position.y = basketY + radius * 0.12;
  g.add(basket, rim);
  return cast(g);
}

/** 噴水の水盤: 縁の反った石の鉢と台座。水面の高さは level */
export function basin(radius: number, level: number, pillar = true): THREE.Group {
  const g = new THREE.Group();
  const stone = std("#9a958c", 0.85);
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  const R = radius;
  const bowl = new THREE.LatheGeometry(
    [v(0.001, 0), v(R * 0.92, 0), v(R * 1.02, 0.05), v(R * 0.98, 0.12), v(R * 1.04, level * 0.55), v(R * 1.01, level * 0.88),
      v(R * 1.1, level + 0.02), v(R * 1.08, level + 0.09), v(R * 0.99, level + 0.09), v(R * 0.95, level + 0.02), v(R * 0.93, level * 0.4), v(0.001, level * 0.3)],
    96,
  );
  g.add(new THREE.Mesh(bowl, stone));
  const post = new THREE.LatheGeometry(
    [v(0.001, 0), v(0.24, 0), v(0.2, 0.06), v(0.09, 0.12), v(0.08, level - 0.06), v(0.15, level + 0.02), v(0.16, level + 0.07), v(0.05, level + 0.09), v(0.035, level + 0.16), v(0.001, level + 0.16)],
    48,
  );
  if (pillar) g.add(new THREE.Mesh(post, stone));
  return cast(g);
}

/** 起伏のある雪の地面 */
export function snowGround(size = 40): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(size, size, 200, 200);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const h = 0.14 * Math.sin(x * 0.9 + 1.3) * Math.sin(z * 0.7) + 0.08 * Math.sin(x * 2.1 + z * 1.4) + 0.03 * Math.sin(x * 5.3 - z * 4.1);
    p.setY(i, h + 0.02);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, std("#9aaac2", 0.75));
  m.receiveShadow = true;
  return m;
}

/** 雪をかぶった松(高さ約 1.7 × scale) */
export function snowPine(scale = 1, turn = 0): THREE.Group {
  const g = new THREE.Group();
  const { trunk, foliage } = pineGeometries();
  const n = foliage.attributes.normal as THREE.BufferAttribute;
  const col: number[] = [];
  const green = new THREE.Color("#16382c"), snow = new THREE.Color("#dfe8f2");
  for (let i = 0; i < n.count; i++) {
    const c = green.clone().lerp(snow, THREE.MathUtils.smoothstep(n.getY(i), 0.5, 0.9));
    col.push(c.r, c.g, c.b);
  }
  foliage.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.add(new THREE.Mesh(trunk, std("#3a2a1f", 0.95)), new THREE.Mesh(foliage, std("#ffffff", 0.85, 0, { vertexColors: true })));
  g.scale.setScalar(scale);
  g.rotation.y = turn;
  return cast(g);
}

const AUTUMN = ["#b4521c", "#c9761f", "#8f3416", "#d29a2a", "#a8401a"];

/** 色づいた広葉樹: 枝分かれした幹と、葉を持つ房の集まり */
export function autumnTree(height = 3): THREE.Group {
  const g = new THREE.Group();
  const rand = rng(911);
  const bark = std("#3b2a1e", 0.95);
  const branch = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, r: number) =>
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 24, r, 9), bark));
  const H = height;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  branch(V(0, 0, 0), V(0.14, H * 0.3, 0), V(0.02, H * 0.56, 0), 0.085);
  const tips = [V(-0.62, H * 0.86, 0.1), V(0.6, H * 0.82, -0.15), V(0.05, H * 0.99, 0.05), V(-0.25, H * 0.76, -0.45), V(0.35, H * 0.72, 0.45)];
  tips.forEach((t, i) => branch(V(0.03, H * (0.45 + i * 0.025), 0), V(t.x * 0.35, t.y * 0.82, t.z * 0.35), t, 0.032));
  const clumps = [0, 1, 2].map((i) => bushGeometry(20 + i, 260));
  const mats = AUTUMN.map((c) => std(c, 0.8, 0, { emissive: c, emissiveIntensity: 0.06 }));
  for (let i = 0; i < 34; i++) {
    const t = tips[i % tips.length]!;
    const m = new THREE.Mesh(clumps[i % 3]!, mats[Math.floor(rand() * mats.length)]!);
    m.position.set(t.x + (rand() - 0.5) * 0.55, t.y + (rand() - 0.5) * 0.4, t.z + (rand() - 0.5) * 0.55);
    m.scale.setScalar(0.13 + rand() * 0.13);
    m.rotation.set(rand() * 3, rand() * 6, rand() * 3);
    g.add(m);
  }
  return cast(g);
}

/** 地面に散った葉。中心(cx, cz)ほど密 */
export function leafLitter(count: number, radius: number, cx = 0, cz = 0): THREE.InstancedMesh {
  const shape = new THREE.Shape();
  shape.moveTo(-1, 0);
  shape.quadraticCurveTo(-0.3, 0.75, 1, 0);
  shape.quadraticCurveTo(-0.3, -0.75, -1, 0);
  const geo = new THREE.ShapeGeometry(shape, 6);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.28 * p.getY(i) * p.getY(i) + 0.14 * p.getX(i) * p.getX(i));
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(geo, std("#ffffff", 0.85, 0, { side: THREE.DoubleSide }), count);
  const rand = rng(5521);
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = radius * rand() ** 0.8, a = rand() * Math.PI * 2;
    d.position.set(cx + Math.cos(a) * r, 0.01 + rand() * 0.06 * (1 - r / radius), cz + Math.sin(a) * r);
    d.rotation.set((rand() - 0.5) * 0.6, rand() * Math.PI * 2, (rand() - 0.5) * 0.6);
    d.scale.setScalar(0.055 + rand() * 0.05);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
    mesh.setColorAt(i, c.set(AUTUMN[Math.floor(rand() * AUTUMN.length)]!).multiplyScalar(0.55 + rand() * 0.5));
  }
  mesh.receiveShadow = true;
  return mesh;
}

/** 枯れ木: 曲がった幹と、二股に分かれていく枝 */
export function deadTree(height = 2.4, seed = 1, color = "#1c1917"): THREE.Group {
  const g = new THREE.Group();
  const rand = rng(seed * 613 + 5);
  const bark = std(color, 0.97);
  const UP = new THREE.Vector3(0, 1, 0);
  const grow = (from: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number) => {
    const mid = from.clone().addScaledVector(dir, len * 0.5).add(new THREE.Vector3(rand() - 0.5, 0, rand() - 0.5).multiplyScalar(len * 0.22));
    const to = from.clone().addScaledVector(dir, len);
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    const geo = new THREE.TubeGeometry(curve, 10, r, 7);
    // 先へ行くほど細くする
    const p = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const s = Math.floor(i / 8) / 10;
      curve.getPointAt(Math.min(s, 1), c);
      v.fromBufferAttribute(p, i).sub(c).multiplyScalar(1 - 0.42 * s).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, bark));
    if (depth <= 0) return;
    for (let k = 0; k < 2; k++) {
      const side = new THREE.Vector3(rand() - 0.5, rand() * 0.3, rand() - 0.5).normalize();
      const next = dir.clone().addScaledVector(side, 0.9).addScaledVector(UP, 0.25).normalize();
      grow(curve.getPointAt(k ? 1 : 0.68), next, len * (0.6 + rand() * 0.18), r * (k ? 0.55 : 0.45), depth - 1);
    }
  };
  grow(new THREE.Vector3(), new THREE.Vector3(0.04, 1, 0).normalize(), height * 0.55, height * 0.045, 3);
  return cast(g);
}

/** 胴のふくらんだドラム缶(高さ 0.88) */
export function barrel(color = "#7a4a30"): THREE.Group {
  const g = new THREE.Group();
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  const body = new THREE.LatheGeometry(
    [v(0.001, 0.02), v(0.27, 0), v(0.3, 0.03), v(0.285, 0.07), v(0.3, 0.2), v(0.318, 0.24), v(0.305, 0.28), v(0.312, 0.44), v(0.305, 0.6), v(0.318, 0.64),
      v(0.3, 0.68), v(0.285, 0.81), v(0.3, 0.85), v(0.27, 0.88), v(0.26, 0.85), v(0.001, 0.855)],
    40,
  );
  g.add(new THREE.Mesh(body, std(color, 0.55, 0.6)));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 14), std("#8d8f94", 0.4, 0.9));
  cap.position.set(0.14, 0.865, 0.06);
  g.add(cap);
  return cast(g);
}

/** 板を打った木箱(一辺 size、底が原点) */
export function crate(size = 0.6): THREE.Group {
  const g = new THREE.Group();
  const panel = std("#7c5c38", 0.9), frame = std("#9a7748", 0.85);
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, rz = 0) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    b.rotation.z = rz;
    g.add(b);
  };
  const s = size, t = s * 0.1;
  add(s * 0.92, s * 0.92, s * 0.92, 0, s / 2, 0, panel);
  for (const x of [-1, 1]) for (const z of [-1, 1]) add(t, s, t, (x * (s - t)) / 2, s / 2, (z * (s - t)) / 2, frame);
  for (const y of [t / 2, s - t / 2]) {
    for (const z of [-1, 1]) add(s - t * 2, t, t, 0, y, (z * (s - t)) / 2, frame);
    for (const x of [-1, 1]) add(t, t, s - t * 2, (x * (s - t)) / 2, y, 0, frame);
  }
  for (const z of [-1, 1]) add(t, s * 1.12, t * 0.6, 0, s / 2, z * (s * 0.47), frame, Math.PI / 4);
  return cast(g);
}

/** きのこ: 反った傘と、根元のふくらんだ柄 */
export function mushroom(cap: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  const stem = new THREE.Mesh(
    new THREE.LatheGeometry([v(0.001, 0), v(0.055, 0.005), v(0.045, 0.05), v(0.028, 0.11), v(0.032, 0.17), v(0.001, 0.17)], 16),
    std("#cfd4c2", 0.6),
  );
  const top = new THREE.Mesh(
    new THREE.LatheGeometry([v(0.001, 0.15), v(0.07, 0.14), v(0.125, 0.125), v(0.13, 0.14), v(0.11, 0.175), v(0.07, 0.21), v(0.03, 0.228), v(0.001, 0.232)], 24),
    cap,
  );
  g.add(stem, top);
  return cast(g);
}

/** 薪: ふぞろいな樹皮と、年輪の見える切り口。長さは x 方向 */
export function log(length = 0.85, radius = 0.075, seed = 1): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(radius, radius * 1.08, length, 20, 8, true);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.09 * Math.sin(a * 7 + seed) + 0.05 * Math.sin(a * 17 + p.getY(i) * 23 + seed * 3);
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, std("#2c1d14", 0.98)));
  for (const side of [-1, 1]) {
    const end = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.04, 24), std("#8a5f38", 0.9));
    end.position.y = (side * length) / 2;
    end.rotation.x = (-side * Math.PI) / 2;
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.45, radius * 0.55, 24), std("#4a2e1a", 0.9));
    ring.position.y = side * (length / 2 + 0.001);
    ring.rotation.x = end.rotation.x;
    g.add(end, ring);
  }
  g.rotation.z = Math.PI / 2;
  const holder = new THREE.Group();
  holder.add(cast(g));
  return holder;
}

/** 焚き火を囲む石 */
export function stoneRing(radius: number, count = 12, color = "#2e3034"): THREE.Group {
  const g = new THREE.Group();
  const rand = rng(77);
  const mat = std(color, 0.95);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + rand() * 0.2;
    const s = new THREE.Mesh(rockGeometry(i % 4 + 1, 1), mat);
    s.position.set(Math.cos(a) * radius, 0.04, Math.sin(a) * radius);
    s.scale.setScalar(radius * (0.19 + rand() * 0.09));
    s.rotation.y = rand() * 6;
    g.add(s);
  }
  return cast(g);
}

/** 起伏のある地面。高さは height(x, z) で決める */
export function terrain(width: number, depth: number, height: (x: number, z: number) => number, color: string): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, depth, 220, 160);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, std(color, 0.95));
  m.receiveShadow = true;
  return m;
}

/** 三角屋根の丸太小屋(幅 1.7)。窓の明かりは glow を渡す */
export function cabin(glow: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const wood = std("#6b4a33", 0.9), dark = std("#3f2b1d", 0.9);
  for (let i = 0; i < 9; i++) {
    const y = 0.06 + i * 0.12;
    for (const z of [-0.6, 0.6]) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.82, 12), i % 2 ? wood : dark);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(0, y, z);
      g.add(beam);
    }
    for (const x of [-0.82, 0.82]) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.36, 12), i % 2 ? dark : wood);
      beam.rotation.x = Math.PI / 2;
      beam.position.set(x, y + 0.06, 0);
      g.add(beam);
    }
  }
  const gable = new THREE.Shape();
  gable.moveTo(-0.66, 0);
  gable.lineTo(0.66, 0);
  gable.lineTo(0, 0.56);
  gable.closePath();
  const tri = new THREE.ExtrudeGeometry(gable, { depth: 1.66, bevelEnabled: false });
  tri.translate(0, 0, -0.83);
  tri.rotateY(Math.PI / 2);
  const attic = new THREE.Mesh(tri, wood);
  attic.position.y = 1.1;
  g.add(attic);
  const snow = std("#dce6f2", 0.8);
  for (const side of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.11, 1.0), snow);
    slab.position.set(0, 1.41, side * 0.38);
    slab.rotation.x = side * 0.71;
    g.add(slab);
  }
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 0.22), std("#7b7f86", 0.95));
  chimney.position.set(0.5, 1.55, -0.2);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.32), glow);
  win.position.set(-0.35, 0.6, 0.67);
  g.add(chimney, win);
  for (const [w, h, x, y] of [[0.4, 0.035, -0.35, 0.6], [0.035, 0.36, -0.35, 0.6], [0.44, 0.05, -0.35, 0.78], [0.44, 0.05, -0.35, 0.42]] as const) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), dark);
    bar.position.set(x, y, 0.685);
    g.add(bar);
  }
  return cast(g);
}

/** 風をはらんだ帆(幅方向が z)。wind で膨らみが変わる */
export function sail(height: number, width: number, color: string): { mesh: THREE.Mesh; fill(amount: number, ripple: number): void } {
  const geo = new THREE.PlaneGeometry(width, height, 20, 24);
  geo.rotateY(Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const base = Float32Array.from(p.array);
  const mesh = new THREE.Mesh(geo, std(color, 0.7, 0, { side: THREE.DoubleSide }));
  mesh.castShadow = true;
  return {
    mesh,
    fill(amount, ripple) {
      for (let i = 0; i < p.count; i++) {
        const y = base[i * 3 + 1]!, z = base[i * 3 + 2]!;
        const u = z / width + 0.5, v = y / height + 0.5;
        const taper = 1 - 0.55 * v; // 上ほど細い三角帆
        const belly = Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(v * 0.85 + 0.08, 1));
        p.setXYZ(i, amount * belly + 0.02 * Math.sin(u * 14 + ripple) * (1 - v) * amount * 3, y, z * taper);
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

/** 先の細い、少し反った草の葉 1 枚(根元が原点、長さ 1) */
export function bladeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1, 2, 6);
  geo.translate(0, 0.5, 0);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i);
    p.setXYZ(i, p.getX(i) * 0.09 * (1 - h * h * 0.92), h, 0.22 * h * h - Math.abs(p.getX(i)) * 0.03);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 型で抜いたゼリー: ひだのある山形。高さ中心が原点 */
export function puddingGeometry(radius: number, height: number, flutes = 10): THREE.BufferGeometry {
  const profile = [[0.001, -0.5], [0.8, -0.5], [0.97, -0.47], [1.0, -0.4], [0.93, -0.16], [0.82, 0.14], [0.72, 0.34], [0.62, 0.45], [0.48, 0.5], [0.3, 0.47], [0.14, 0.43], [0.001, 0.42]]
    .map(([r, y]) => new THREE.Vector2(r! * radius, y! * height));
  const smooth = new THREE.SplineCurve(profile).getPoints(60).map((p) => new THREE.Vector2(Math.max(p.x, 0.001), p.y));
  const geo = new THREE.LatheGeometry(smooth, 160);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const v = p.getY(i) / height + 0.5;
    const k = 1 + 0.075 * Math.abs(Math.cos((a * flutes) / 2)) * Math.sin(Math.PI * Math.min(Math.max(v * 1.05, 0), 1));
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 炎のしずく形(根元が原点) */
export function flameGeometry(radius: number, height: number): THREE.BufferGeometry {
  const pts = Array.from({ length: 25 }, (_, i) => {
    const v = i / 24;
    return new THREE.Vector2(Math.max(radius * Math.sin(Math.PI * Math.min(v * 1.15, 1)) ** 0.8 * (1 - v ** 2.4), 0.001), v * height);
  });
  return new THREE.LatheGeometry(pts, 32);
}

/** 岩を積んだ崖。原点は底の中央、幅 width × 高さ height × 奥行き depth */
export function cliff(width: number, height: number, depth: number, color: string, seed = 1): THREE.Group {
  const g = new THREE.Group();
  const rand = rng(seed * 977 + 3);
  const shapes = [0, 1, 2].map((i) => rockGeometry(seed + i * 5, 2));
  const mats = [0.82, 1, 1.16].map((k) => std(new THREE.Color(color).multiplyScalar(k), 0.96));
  const rows = Math.max(Math.ceil(height / 0.4), 1), cols = Math.max(Math.ceil(width / 0.5), 1);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const m = new THREE.Mesh(shapes[(x + y * 2) % 3]!, mats[Math.floor(rand() * 3)]!);
      const s = 0.3 + rand() * 0.14;
      m.position.set((x / cols - 0.5) * width + (rand() - 0.5) * 0.18 + (y % 2) * 0.12, ((y + 0.5) / rows) * height + (rand() - 0.5) * 0.1, (rand() - 0.5) * depth * 0.45);
      m.scale.set(s * 1.15, s * 1.05, depth * (0.4 + rand() * 0.15));
      m.rotation.set((rand() - 0.5) * 0.4, rand() * 6.28, (rand() - 0.5) * 0.4);
      g.add(m);
    }
  }
  return cast(g);
}

/** 草むら。place が null を返した場所には生やさない */
export function grassField(count: number, place: (u: number, v: number) => [number, number, number] | null, color: string, height = 0.2): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(bladeGeometry(), std("#ffffff", 0.85, 0, { side: THREE.DoubleSide }), count);
  const rand = rng(8123);
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  let n = 0;
  for (let i = 0; i < count * 2 && n < count; i++) {
    const at = place(rand(), rand());
    const turn = rand() * 6.28, h = height * (0.6 + rand() * 0.8), shade = 0.6 + rand() * 0.7;
    if (!at) continue;
    d.position.set(...at);
    d.rotation.set((rand() - 0.5) * 0.7, turn, (rand() - 0.5) * 0.7);
    d.scale.setScalar(h);
    d.updateMatrix();
    mesh.setMatrixAt(n, d.matrix);
    mesh.setColorAt(n++, c.set(color).multiplyScalar(shade));
  }
  mesh.count = n;
  mesh.receiveShadow = true;
  return mesh;
}

/** 花瓶(高さ中心が原点) */
export function vaseGeometry(height: number): THREE.BufferGeometry {
  const profile = [[0.001, -0.5], [0.2, -0.5], [0.24, -0.47], [0.36, -0.36], [0.43, -0.18], [0.4, 0.02], [0.27, 0.18], [0.14, 0.28], [0.125, 0.36], [0.15, 0.45], [0.2, 0.5], [0.175, 0.5], [0.13, 0.46]]
    .map(([r, y]) => new THREE.Vector2(r! * height, y! * height));
  const pts = new THREE.SplineCurve(profile).getPoints(90).map((p) => new THREE.Vector2(Math.max(p.x, 0.001), p.y));
  return new THREE.LatheGeometry(pts, 128);
}

/** 魚(頭が +x、全長 約 0.62) */
export function fish(body: THREE.Material, fin: THREE.Material, eye: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const profile = [[-0.27, 0.001], [-0.25, 0.022], [-0.18, 0.038], [-0.06, 0.092], [0.06, 0.112], [0.17, 0.095], [0.25, 0.058], [0.3, 0.001]]
    .map(([x, r]) => new THREE.Vector2(r!, x!));
  const pts = new THREE.SplineCurve(profile).getPoints(40).map((p) => new THREE.Vector2(Math.max(p.x, 0.001), p.y));
  const trunk = new THREE.Mesh(new THREE.LatheGeometry(pts, 32).rotateZ(-Math.PI / 2), body);
  trunk.scale.z = 0.5;
  g.add(trunk);
  const flat = (points: [number, number][]) => {
    const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }).translate(0, 0, -0.004), fin);
  };
  g.add(
    flat([[-0.23, 0], [-0.34, 0.11], [-0.36, 0.1], [-0.32, 0], [-0.36, -0.1], [-0.34, -0.11]]),
    flat([[-0.08, 0.075], [-0.04, 0.18], [0.04, 0.165], [0.13, 0.095]]),
    flat([[-0.1, -0.07], [-0.08, -0.15], [0.0, -0.1]]),
  );
  for (const z of [-1, 1]) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), eye);
    dot.position.set(0.2, 0.025, z * 0.042);
    g.add(dot);
  }
  return cast(g);
}

/** 海藻の株(根元が原点) */
export function kelp(height: number, material: THREE.Material, seed = 1): THREE.Group {
  const g = new THREE.Group();
  const rand = rng(seed * 313 + 11);
  for (let k = 0; k < 4; k++) {
    const h = height * (0.55 + rand() * 0.55);
    const geo = new THREE.PlaneGeometry(0.11, h, 2, 24).translate(0, h / 2, 0);
    const p = geo.attributes.position as THREE.BufferAttribute;
    const phase = rand() * 6.28;
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i) / h;
      const edge = p.getX(i);
      p.setXYZ(i, edge * (1 - v ** 3 * 0.9) * (1 + 0.28 * Math.sin(v * 22 + phase)) + Math.sin(v * 5 + phase) * 0.09 * v, p.getY(i), edge * Math.sin(v * 9 + phase) * 0.5);
    }
    geo.computeVertexNormals();
    const blade = new THREE.Mesh(geo, material);
    blade.position.set((rand() - 0.5) * 0.22, 0, (rand() - 0.5) * 0.16);
    blade.rotation.set((rand() - 0.5) * 0.2, (rand() - 0.5) * 1.4, (rand() - 0.5) * 0.3);
    g.add(blade);
  }
  return cast(g);
}

/** 針葉樹(高さ約 1.6 × scale、根元が原点)。material を 1 つ渡すと影絵のように単色になる */
export function pine(scale: number, needles: THREE.Material, bark: THREE.Material = needles, turn = 0): THREE.Group {
  const { trunk, foliage } = pineGeometries();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(trunk, bark), new THREE.Mesh(foliage, needles));
  g.scale.setScalar(scale);
  g.rotation.y = turn;
  return cast(g);
}

/** 積もる量を変えられる針葉樹の群れ。setSnow(0..1) で上向きの面から白くなる */
export function snowyPines(places: readonly (readonly [number, number, number])[]): { group: THREE.Group; setSnow(amount: number): void } {
  const { trunk, foliage } = pineGeometries();
  const n = foliage.attributes.normal as THREE.BufferAttribute;
  const col = new THREE.Float32BufferAttribute(new Float32Array(n.count * 3), 3);
  foliage.setAttribute("color", col);
  const needles = std("#ffffff", 0.85, 0, { vertexColors: true });
  const bark = std("#3a2a1f", 0.95);
  const group = new THREE.Group();
  places.forEach(([x, z, s], i) => {
    const t = new THREE.Group();
    t.add(new THREE.Mesh(trunk, bark), new THREE.Mesh(foliage, needles));
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    t.rotation.y = i * 2.2;
    group.add(t);
  });
  cast(group);
  const green = new THREE.Color("#1f4a37"), snow = new THREE.Color("#e8eff8"), c = new THREE.Color();
  let last = -1;
  return {
    group,
    setSnow(amount) {
      if (amount === last) return;
      last = amount;
      const edge = 1.0 - amount * 0.75;
      for (let i = 0; i < n.count; i++) {
        c.copy(green).lerp(snow, THREE.MathUtils.smoothstep(n.getY(i), edge - 0.15, edge + 0.3) * Math.min(amount * 1.6, 1));
        col.setXYZ(i, c.r, c.g, c.b);
      }
      col.needsUpdate = true;
    },
  };
}

/** 広葉樹(根元が原点)。葉の色は複数渡せる */
export function leafyTree(height: number, colors: readonly string[], seed = 1): THREE.Group {
  const g = new THREE.Group();
  const rand = rng(seed * 733 + 5);
  const bark = std("#4a3424", 0.95);
  const H = height;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const limb = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, r: number) =>
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 12, r, 8), bark));
  limb(V(0, 0, 0), V(H * 0.04, H * 0.3, 0), V(0, H * 0.55, 0), H * 0.035);
  const clumps = [0, 1, 2].map((i) => bushGeometry(seed * 7 + i, 200));
  const mats = colors.map((c) => std(c, 0.85, 0, { emissive: c, emissiveIntensity: 0.05 }));
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, v = i / 15;
    const spread = Math.sin(Math.PI * (v * 0.8 + 0.15)) * H * 0.24 * (0.6 + rand() * 0.5);
    const at = V(Math.cos(a) * spread, H * (0.56 + v * 0.36) + (rand() - 0.5) * H * 0.06, Math.sin(a) * spread);
    if (i % 3 === 0) limb(V(0, H * 0.45, 0), V(at.x * 0.3, at.y * 0.9, at.z * 0.3), at, H * 0.012);
    const m = new THREE.Mesh(clumps[i % 3]!, mats[Math.floor(rand() * mats.length)]!);
    m.position.copy(at);
    m.scale.setScalar(H * (0.1 + rand() * 0.05));
    m.rotation.set(rand() * 3, rand() * 6, rand() * 3);
    g.add(m);
  }
  return cast(g);
}

/** 尾根の走る山。snowLine(0..1)より上は雪。原点は底の中央 */
export function mountain(radius: number, height: number, seed: number, rock: string, snowLine = 0.62): THREE.Mesh {
  const R = 72, A = 128;
  const rand = rng(seed * 389 + 17);
  const phase = Array.from({ length: 8 }, () => rand() * 6.28);
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const base = new THREE.Color(rock), snow = new THREE.Color("#f1f6fa"), c = new THREE.Color();
  for (let j = 0; j <= R; j++) {
    const r = j / R;
    for (let i = 0; i <= A; i++) {
      const a = (i / A) * Math.PI * 2;
      const ridge = 1 - Math.abs(Math.sin(a * 2.5 + phase[0]! + r * 2.2));
      const ridge2 = 1 - Math.abs(Math.sin(a * 6 + phase[1]! - r * 5));
      const rough = Math.sin(a * 13 + r * 23 + phase[2]!) * Math.sin(a * 7 - r * 31 + phase[3]!);
      const lift = (1 - r) ** 1.35 * (1 + (ridge - 0.5) * 0.55 * Math.min(r * 4, 1)) + ((ridge2 - 0.5) * 0.11 + rough * 0.04) * Math.sin(Math.PI * r);
      const wide = radius * r * (1 + 0.16 * Math.sin(a * 3 + phase[4]!) + 0.08 * Math.sin(a * 5 + phase[5]!));
      pos.push(Math.cos(a) * wide, Math.max(lift, 0) * height, Math.sin(a) * wide);
      const edge = snowLine + rough * 0.09 - (ridge2 - 0.5) * 0.18;
      c.copy(base).multiplyScalar(0.82 + ridge * 0.3 + rough * 0.1).lerp(snow, THREE.MathUtils.smoothstep(lift, edge - 0.03, edge + 0.05));
      col.push(c.r, c.g, c.b);
      if (j < R && i < A) {
        const k = j * (A + 1) + i;
        idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, std("#ffffff", 0.92, 0, { vertexColors: true, flatShading: true }));
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** 柱サボテン(根元が原点、高さ約 1.9) */
export function cactus(seed = 1): THREE.Group {
  const g = new THREE.Group();
  const skin = std("#4f8450", 0.75);
  const rand = rng(seed * 53 + 1);
  const ribbed = (curve: THREE.Curve<THREE.Vector3>, radius: number) => {
    const seg = 32, round = 48;
    const geo = new THREE.TubeGeometry(curve, seg, radius, round);
    const p = geo.attributes.position as THREE.BufferAttribute;
    const centre = new THREE.Vector3(), v = new THREE.Vector3();
    for (let j = 0; j <= seg; j++) {
      curve.getPointAt(j / seg, centre);
      const taper = j / seg > 0.84 ? Math.cos(((j / seg - 0.84) / 0.16) * 1.5) : 1;
      for (let i = 0; i <= round; i++) {
        const k = j * (round + 1) + i;
        v.fromBufferAttribute(p, k).sub(centre).multiplyScalar(taper * (1 + 0.13 * Math.abs(Math.cos((i / round) * Math.PI * 10)))).add(centre);
        p.setXYZ(k, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, skin));
  };
  const V = (x: number, y: number) => new THREE.Vector3(x, y, 0);
  ribbed(new THREE.LineCurve3(V(0, 0), V(0, 1.75 + rand() * 0.3)), 0.15);
  for (const side of [-1, 1]) {
    const y = 0.55 + rand() * 0.4, up = 0.45 + rand() * 0.35;
    ribbed(new THREE.CatmullRomCurve3([V(side * 0.08, y), V(side * 0.3, y + 0.02), V(side * 0.4, y + 0.18), V(side * 0.41, y + up + 0.1)]), 0.09);
  }
  g.rotation.y = rand() * 1.4 - 0.7;
  return cast(g);
}

/** 割れ目がぴったり合う石の破片。rest は割れる前の箱の中での中心(底面が y=0)。
    同じ位置の頂点は同じだけ動くので、隣の破片と隙間なく組み合わさる */
export function stoneShard(half: THREE.Vector3, rest: THREE.Vector3, size: THREE.Vector3, amount = 0.045): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(half.x * 2, half.y * 2, half.z * 2, 7, 7, 7);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const skin = new THREE.Color("#8f877a"), core = new THREE.Color("#cbbfa9"), c = new THREE.Color();
  const wave = (x: number, y: number, z: number) => Math.sin(x * 11.3 + y * 7.1 + z * 5.7) * 0.6 + Math.sin(x * 23.7 - z * 19.1 + y * 13.3) * 0.4;
  const centre = new THREE.Vector3(0, size.y / 2, 0);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + rest.x, y = p.getY(i) + rest.y, z = p.getZ(i) + rest.z;
    const outer = Math.max(Math.abs(x) / (size.x / 2), Math.abs(y - centre.y) / (size.y / 2), Math.abs(z) / (size.z / 2)) > 0.995;
    c.copy(outer ? skin : core).multiplyScalar(0.9 + 0.14 * wave(z * 2.1, x * 1.7, y * 2.9));
    col.push(c.r, c.g, c.b);
    // 外形は少し丸め、面は波打たせる
    const q = new THREE.Vector3(x, y, z).sub(centre);
    const far = Math.max(q.length() / (size.x * 0.62), 1);
    q.multiplyScalar(1 / (1 + (far - 1) * 0.5)).add(centre);
    q.x += wave(y, z, x) * amount;
    q.y += wave(z, x, y) * amount * (y < 0.01 ? 0 : 1);
    q.z += wave(x, y, z) * amount;
    p.setXYZ(i, q.x - rest.x, q.y - rest.y, q.z - rest.z);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

/** 石灯籠(高さ約 1.25、根元が原点)。指定の素材 1 つで作る */
export function lantern(material: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, y: number, turn = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.y = y;
    m.rotation.y = turn;
    g.add(m);
  };
  const lathe = (pts: [number, number][], seg: number) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  add(lathe([[0.001, 0], [0.3, 0], [0.3, 0.07], [0.2, 0.13], [0.001, 0.13]], 6), 0);
  add(new THREE.CylinderGeometry(0.085, 0.11, 0.42, 16), 0.34);
  add(lathe([[0.001, 0], [0.12, 0], [0.27, 0.09], [0.27, 0.15], [0.001, 0.15]], 6), 0.54);
  for (let i = 0; i < 4; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.055), material);
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    post.position.set(Math.cos(a) * 0.16, 0.8, Math.sin(a) * 0.16);
    g.add(post);
  }
  add(lathe([[0.001, 0], [0.42, 0], [0.4, 0.05], [0.2, 0.16], [0.07, 0.2], [0.001, 0.2]], 6), 0.91);
  add(new THREE.SphereGeometry(0.07, 16, 12), 1.17);
  return cast(g);
}

/** 額に入った風景画(幅 width × 高さ height、中心が原点、厚み 約 0.1) */
export function painting(width: number, height: number, seed: number): THREE.Group {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = Math.round((256 * height) / width);
  const ctx = canvas.getContext("2d")!;
  const W = canvas.width, H = canvas.height;
  const rand = rng(seed * 71 + 9);
  const skies = [["#2f4a78", "#f2b680"], ["#7fb2d8", "#f3ecd2"], ["#24304e", "#c9707a"], ["#5a8f9a", "#e8d9a8"], ["#8aa0c8", "#f6d0b0"]];
  const [top, low] = skies[seed % skies.length]!;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.7);
  sky.addColorStop(0, top!);
  sky.addColorStop(1, low!);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,244,214,0.9)";
  ctx.beginPath();
  ctx.arc(W * (0.25 + rand() * 0.5), H * (0.2 + rand() * 0.2), W * 0.08, 0, 7);
  ctx.fill();
  ["#6d7590", "#4a5a66", "#33472f"].forEach((color, k) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, H * (0.5 + k * 0.14) + Math.sin(x * 0.02 + rand() * 0.4 + k * 2 + seed) * H * 0.08 - rand() * H * 0.03);
    ctx.lineTo(W, H);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  // 額の上の照明に当たっているように、絵は少し自分でも光る
  const art = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.12, height - 0.12), std("#ffffff", 0.6, 0, { map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.8 }));
  art.position.z = 0.045;
  g.add(art);
  const wood = std("#7a5a32", 0.45, 0.35);
  for (const [w, h, x, y] of [[width, 0.08, 0, height / 2 - 0.04], [width, 0.08, 0, -height / 2 + 0.04], [0.08, height, -width / 2 + 0.04, 0], [0.08, height, width / 2 - 0.04, 0]] as const) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.11), wood);
    bar.position.set(x, y, 0);
    g.add(bar);
  }
  return cast(g);
}

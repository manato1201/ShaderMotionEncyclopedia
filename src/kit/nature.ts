/* 木・岩・茂みの形。インスタンス描画で並べても細部が残るように、葉や針葉の房を 1 枚ずつ持つ。
   どれも閉じた立体だけでできているので、片面の材質(FrontSide)のまま使える。 */
import * as THREE from "three";
import { rng } from "./math";

type V = THREE.Vector3;

/** 三角形 abc と下の点 d でできる薄い四面体を、面が外を向くように足す */
function tetra(out: number[], a: V, b: V, c: V, d: V): void {
  const n = new THREE.Vector3()
    .subVectors(b, a)
    .cross(new THREE.Vector3().subVectors(c, a));
  if (n.dot(new THREE.Vector3().subVectors(d, a)) > 0) [b, c] = [c, b];
  for (const p of [a, b, c, a, d, b, b, d, c, c, d, a]) out.push(p.x, p.y, p.z);
}

function addSolid(out: number[], geo: THREE.BufferGeometry): void {
  const flat = geo.index ? geo.toNonIndexed() : geo;
  const p = flat.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) out.push(p.getX(i), p.getY(i), p.getZ(i));
  if (flat !== geo) flat.dispose();
  geo.dispose();
}

/** 頂点の並びから形を作る。uv の v は高さ(0..1) */
function build(pos: number[]): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox!;
  const uv: number[] = [];
  for (let i = 0; i < pos.length; i += 3)
    uv.push(0.5, (pos[i + 1]! - min.y) / Math.max(max.y - min.y, 1e-5));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

/** 松: 幹と、下がり気味の枝に針葉の房を並べた樹冠(高さ約 1.7、幅約 0.95) */
export function pineGeometries(): {
  trunk: THREE.BufferGeometry;
  foliage: THREE.BufferGeometry;
} {
  const rand = rng(4177);
  const trunk = new THREE.CylinderGeometry(0.012, 0.065, 1.4, 8, 6);
  const tp = trunk.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < tp.count; i++) {
    const k = 0.86 + rand() * 0.28;
    tp.setXYZ(i, tp.getX(i) * k, tp.getY(i), tp.getZ(i) * k);
  }
  trunk.translate(0, 0.7, 0);
  trunk.computeVertexNormals();

  const pos: number[] = [];
  const core = new THREE.ConeGeometry(0.17, 1.2, 7, 1);
  core.translate(0, 0.98, 0);
  addSolid(pos, core);

  const WHORLS = 11;
  for (let w = 0; w < WHORLS; w++) {
    const h = w / (WHORLS - 1);
    const y = 0.36 + h * 1.18;
    const length = 0.5 * (1 - h * 0.82) + 0.04;
    const count = h > 0.7 ? 6 : 8;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + w * 0.83 + (rand() - 0.5) * 0.35;
      const len = length * (0.8 + rand() * 0.36);
      const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const side = new THREE.Vector3(-out.z, 0, out.x);
      const droop = 0.3 + rand() * 0.2;
      const spine = (s: number): V =>
        out
          .clone()
          .multiplyScalar(0.02 + len * s)
          .setY(y + len * (-droop * s + 0.2 * s * s * s));
      for (let j = 0; j < 4; j++) {
        const s = 0.14 + j * 0.22;
        const wide = len * 0.36 * (1 - s * 0.55);
        for (const dir of [-1, 1]) {
          const tip = spine(s + 0.17).addScaledVector(side, dir * wide);
          tip.y -= wide * (0.18 + rand() * 0.2);
          const under = spine(s + 0.05);
          under.y -= len * 0.11;
          tetra(pos, spine(s - 0.1), spine(s + 0.16), tip, under);
        }
      }
      const under = spine(0.86);
      under.y -= len * 0.08;
      tetra(
        pos,
        spine(0.74).addScaledVector(side, len * 0.09),
        spine(0.74).addScaledVector(side, -len * 0.09),
        spine(1.08),
        under,
      );
    }
  }
  const tip = new THREE.ConeGeometry(0.045, 0.24, 6, 1);
  tip.translate(0, 1.62, 0);
  addSolid(pos, tip);
  return { trunk, foliage: build(pos) };
}

/** 岩: 細かく割った二十面体をでこぼこにし、何か所かを平らに割る(半径約 1) */
export function rockGeometry(seed = 1, detail = 1): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, Math.min(detail + 3, 5));
  const rand = rng(seed * 101 + 7);
  const waves = Array.from({ length: 12 }, (_, i) => {
    const dir = new THREE.Vector3(
      rand() - 0.5,
      rand() - 0.5,
      rand() - 0.5,
    ).normalize();
    const freq =
      i < 4 ? 1.6 + rand() : i < 8 ? 3.4 + rand() * 2 : 8 + rand() * 4;
    return {
      dir: dir.multiplyScalar(freq),
      phase: rand() * 6.28,
      amp: i < 4 ? 0.1 : i < 8 ? 0.045 : 0.018,
    };
  });
  const cuts = Array.from({ length: 7 }, () => ({
    n: new THREE.Vector3(rand() - 0.5, rand() - 0.35, rand() - 0.5).normalize(),
    h: 0.66 + rand() * 0.24,
  }));
  const p = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    let r = 1;
    for (const w of waves)
      r += w.amp * (1 - 2 * Math.abs(Math.sin(v.dot(w.dir) + w.phase)));
    v.multiplyScalar(r);
    for (const c of cuts) {
      const over = v.dot(c.n) - c.h;
      if (over > 0) v.addScaledVector(c.n, -over * 0.92);
    }
    p.setXYZ(i, v.x, v.y * 0.78, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 茂み: 暗い芯のまわりを小さな葉で覆う(半径約 1) */
export function bushGeometry(seed = 1, leaves = 220): THREE.BufferGeometry {
  const rand = rng(seed * 131 + 11);
  const pos: number[] = [];
  addSolid(pos, new THREE.IcosahedronGeometry(0.62, 1));
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < leaves; i++) {
    const y = 1 - (2 * (i + 0.5)) / leaves;
    const ring = Math.sqrt(1 - y * y);
    const a = i * 2.399963 + rand() * 0.4;
    const normal = new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring);
    const center = normal.clone().multiplyScalar(0.72 + rand() * 0.3);
    const along = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5)
      .cross(normal)
      .normalize();
    const across = new THREE.Vector3().crossVectors(normal, along).normalize();
    const size = 0.17 + rand() * 0.12;
    const tip = center
      .clone()
      .addScaledVector(along, size)
      .addScaledVector(up, -size * 0.25)
      .addScaledVector(normal, size * 0.45);
    const under = center.clone().addScaledVector(normal, -size * 0.35);
    tetra(
      pos,
      center.clone().addScaledVector(across, size * 0.55),
      center.clone().addScaledVector(across, -size * 0.55),
      tip,
      under,
    );
  }
  return build(pos);
}

/** 花: 反り返った花弁と中心の粒(半径約 1、上向き) */
export function flowerGeometry(petals = 6): THREE.BufferGeometry {
  const pos: number[] = [];
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const at = (r: number, turn: number, y: number): V =>
      new THREE.Vector3(Math.cos(a + turn) * r, y, Math.sin(a + turn) * r);
    tetra(pos, at(0.12, 0, 0), at(0.78, -0.36, 0.3), at(1, 0, 0.42), at(0.6, 0, 0.02));
    tetra(pos, at(0.12, 0, 0), at(1, 0, 0.42), at(0.78, 0.36, 0.3), at(0.6, 0, 0.02));
  }
  addSolid(pos, new THREE.IcosahedronGeometry(0.24, 1).translate(0, 0.14, 0));
  return build(pos);
}

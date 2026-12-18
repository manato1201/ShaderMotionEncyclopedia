/* 窪みに汚れが溜まる質感=曲率マスク(Three.js)
   溝の彫られた石柱と岩の塊。表面の凹凸から曲率(窪みか稜線か)を頂点ごとに求め、
   on では窪みに茶色い汚れが溜まり稜線は擦れて白っぽくなる。off は一様な石色。
   ゆっくり回して、溝の底と稜線の明暗の逆転を見せる。 */
import * as THREE from "three";

export const LOOP = 10;

// 決定的な 3D 値ノイズ(岩肌の凹凸用)
function hash3(x: number, y: number, z: number): number {
  let h = Math.imul(x | 0, 0x8da6b343) ^ Math.imul(y | 0, 0xd8163841) ^ Math.imul(z | 0, 0xcb1ab31f);
  h = Math.imul(h ^ (h >>> 13), 0x165667b1);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise3(p: THREE.Vector3): number {
  const ix = Math.floor(p.x), iy = Math.floor(p.y), iz = Math.floor(p.z);
  const fx = p.x - ix, fy = p.y - iy, fz = p.z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const L = (a: number, b: number, t: number): number => a + (b - a) * t;
  return L(
    L(L(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), u), L(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), u), v),
    L(L(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), u), L(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), u), v),
    w,
  );
}
function fbm(p: THREE.Vector3): number {
  let s = 0, a = 0.55, f = 1;
  for (let o = 0; o < 4; o++) {
    s += a * noise3(p.clone().multiplyScalar(f));
    a *= 0.5; f *= 2.1;
  }
  return s; // おおよそ 0..1.05
}

export type Curvature = {
  group: THREE.Group;
  state: { dirt: number };
  update(t: number, on: boolean): void;
};

const STONE = new THREE.Color("#9a958c");
const DIRT = new THREE.Color("#4a3a28");
const WORN = new THREE.Color("#d8d2c4");

/** 頂点色に「窪み=汚れ、稜線=擦れ」を焼く。cavity は -1(稜線)..1(窪み) */
function paint(geo: THREE.BufferGeometry, cavityOf: (i: number) => number): void {
  const n = geo.attributes.position!.count;
  const colors = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const cav = Math.max(-1, Math.min(1, cavityOf(i)));
    c.copy(STONE);
    if (cav > 0) c.lerp(DIRT, Math.pow(cav, 0.7) * 0.9);
    else c.lerp(WORN, Math.pow(-cav, 0.8) * 0.75);
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

export function createCurvatureCavity(): Curvature {
  const group = new THREE.Group();
  const state = { dirt: 1 };
  const mat = new THREE.MeshStandardMaterial({
    color: "#ffffff", roughness: 0.94, vertexColors: true,
  });

  // 溝の彫られた石柱(フルーティング)。溝の底が窪み、山が稜線
  const FLUTES = 14;
  const colGeo = new THREE.CylinderGeometry(0.52, 0.56, 2.15, 220, 24, false);
  {
    const pos = colGeo.attributes.position!;
    const cav = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.05) {
        const th = Math.atan2(z, x);
        const groove = Math.cos(th * FLUTES); // 1=山, -1=溝の底
        const nr = r + groove * 0.045 + (fbm(new THREE.Vector3(x * 3, y * 3, z * 3)) - 0.5) * 0.02;
        pos.setX(i, Math.cos(th) * nr);
        pos.setZ(i, Math.sin(th) * nr);
        cav[i] = -groove; // 溝の底で +1
      }
    }
    colGeo.computeVertexNormals();
    paint(colGeo, (i) => cav[i]!);
  }
  const column = new THREE.Mesh(colGeo, mat);
  column.position.set(-0.95, 1.32, 0);
  column.castShadow = true;
  column.receiveShadow = true;
  group.add(column);
  const capMat = new THREE.MeshStandardMaterial({ color: "#8d887e", roughness: 0.9 });
  for (const y of [0.18, 2.46]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.35), capMat);
    cap.position.set(-0.95, y, 0);
    cap.castShadow = true;
    cap.receiveShadow = true;
    group.add(cap);
  }

  // 岩の塊: ノイズで凹凸を付け、ラプラシアン(周りとの高さの差)で窪みを判定
  const rockGeo = new THREE.SphereGeometry(0.78, 110, 80);
  {
    const pos = rockGeo.attributes.position!;
    const height = (dir: THREE.Vector3): number =>
      (fbm(dir.clone().multiplyScalar(2.6).add(new THREE.Vector3(7, 3, 5))) - 0.52) * 0.34 +
      (fbm(dir.clone().multiplyScalar(7.5)) - 0.5) * 0.07;
    const dirs: THREE.Vector3[] = [];
    const hs = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const dir = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
      dirs.push(dir);
      hs[i] = height(dir);
      const r = 0.78 + hs[i]!;
      pos.setXYZ(i, dir.x * r * 1.08, dir.y * r * 0.92, dir.z * r);
    }
    rockGeo.computeVertexNormals();
    const tmp = new THREE.Vector3();
    const axisA = new THREE.Vector3();
    const axisB = new THREE.Vector3();
    paint(rockGeo, (i) => {
      const dir = dirs[i]!;
      axisA.set(0, 1, 0).cross(dir);
      if (axisA.lengthSq() < 1e-4) axisA.set(1, 0, 0);
      axisA.normalize();
      axisB.copy(dir).cross(axisA);
      let sum = 0;
      for (const s of [1, -1]) {
        tmp.copy(dir).addScaledVector(axisA, 0.09 * s).normalize();
        sum += height(tmp);
        tmp.copy(dir).addScaledVector(axisB, 0.09 * s).normalize();
        sum += height(tmp);
      }
      // 周りより低い(窪み)ほど +、高い(稜線)ほど -
      return (sum / 4 - hs[i]!) * 14;
    });
  }
  const rock = new THREE.Mesh(rockGeo, mat);
  rock.position.set(0.95, 0.78, 0.15);
  rock.castShadow = true;
  rock.receiveShadow = true;
  group.add(rock);

  let lastOn: boolean | null = null;
  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 行って戻る回転で頭と尻を一致させる
      const swing = Math.sin(ph * Math.PI * 2);
      column.rotation.y = swing * 0.55;
      rock.rotation.y = swing * 0.8;
      rock.rotation.x = Math.sin(ph * Math.PI * 4) * 0.05;
      state.dirt = on ? 1 : 0;
      if (on !== lastOn) {
        lastOn = on;
        mat.vertexColors = on;
        mat.color.set(on ? "#ffffff" : "#9a958c");
        mat.needsUpdate = true;
      }
    },
  };
}

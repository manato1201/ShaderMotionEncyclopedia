/* 岩肌の凹凸(ノイズ変位)。滑らかな球へ多重のノイズで凹凸を付けると、
   角の立った岩肌になり、苔の付く場所まで形から決まる。
   off は変位なしの滑らかな卵型のまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, hash1, lerp, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const AMP = 0.34;

/** 3 次元の値ノイズ(格子ハッシュの補間) */
function noise3(x: number, y: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);
  const h = (i: number, j: number, k: number) =>
    hash1(i * 157 + j * 311 + k * 74, seed);
  return lerp(
    lerp(lerp(h(xi, yi, zi), h(xi + 1, yi, zi), u), lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
    lerp(lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v),
    w,
  );
}
function fbm3(x: number, y: number, z: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1.6;
  for (let o = 0; o < 4; o++) {
    sum += amp * (noise3(x * freq, y * freq, z * freq, 7 + o * 13) * 2 - 1);
    amp *= 0.52;
    freq *= 2.15;
  }
  return sum;
}

const demo: Demo = {
  id: "sdf-noise-displacement",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -45, keyElevation: 42, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.3, 0),
    });
    // 岩(主役): 変位あり/なしの頂点を両方用意して切り替える
    const geo = new THREE.SphereGeometry(1.28, 110, 78);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const smooth = new Float32Array(pos.array);
    const rough = new Float32Array(pos.count * 3);
    const colors = new Float32Array(pos.count * 3);
    const rockCol = new THREE.Color("#7d7a72");
    const darkCol = new THREE.Color("#4e4c46");
    const mossCol = new THREE.Color("#4e7a3d");
    const tmpCol = new THREE.Color();
    let maxDisp = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = smooth[i * 3]!;
      const y = smooth[i * 3 + 1]!;
      const z = smooth[i * 3 + 2]!;
      const len = Math.hypot(x, y, z);
      const nx = x / len;
      const ny = y / len;
      const nz = z / len;
      const d = fbm3(nx * 1.4 + 3, ny * 1.4, nz * 1.4) * AMP
        + fbm3(nx * 4.5, ny * 4.5 + 8, nz * 4.5) * 0.07;
      maxDisp = Math.max(maxDisp, Math.abs(d));
      const r = len + d;
      rough[i * 3] = nx * r * 1.12;
      rough[i * 3 + 1] = ny * r * 0.94;
      rough[i * 3 + 2] = nz * r;
      // 色: 凹みは暗く、上向きの面には苔
      const cavity = clamp(0.5 - d * 2.4);
      tmpCol.copy(rockCol).lerp(darkCol, cavity * 0.75);
      const moss = clamp((ny - 0.25) * 1.6) * clamp(0.6 + fbm3(nx * 3, ny * 3 + 20, nz * 3));
      tmpCol.lerp(mossCol, moss * 0.75);
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const rockMat = S.track(new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.95, flatShading: true,
    }));
    const rock = new THREE.Mesh(geo, rockMat);
    rock.position.y = 1.32;
    rock.castShadow = true;
    rock.receiveShadow = true;
    S.scene.add(rock);
    const pedestal = S.props.pedestal(1.35, 0.34, "teal");
    pedestal.position.y = 0;
    S.scene.add(pedestal);

    // 周りの小石と草、松
    const pebbleRand = rng(37);
    for (let i = 0; i < 16; i++) {
      const pebble = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.09 + pebbleRand() * 0.14, 0),
        S.mat.matte("#6e6a62"),
      );
      const a = pebbleRand() * TAU;
      const r = 1.75 + pebbleRand() * 1.5;
      pebble.position.set(Math.cos(a) * r, 0.07, Math.sin(a) * r * 0.72);
      pebble.rotation.set(pebbleRand() * 3, pebbleRand() * 3, 0);
      pebble.castShadow = true;
      S.scene.add(pebble);
    }
    for (let i = 0; i < 40; i++) {
      const a = pebbleRand() * TAU;
      const r = 1.65 + pebbleRand() * 1.9;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.34 + pebbleRand() * 0.22, 6), S.mat.ceramic("#4e7a3d"));
      blade.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r * 0.72);
      blade.rotation.set((pebbleRand() - 0.5) * 0.5, 0, (pebbleRand() - 0.5) * 0.5);
      S.scene.add(blade);
    }
    const pine = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.5, 10), S.mat.matte("#4a3626"));
    trunk.position.y = 0.75;
    trunk.rotation.z = 0.16;
    pine.add(trunk);
    for (const [x, y, s] of [[-0.25, 1.85, 1], [0.42, 2.25, 0.8], [0.05, 2.65, 0.62]] as const) {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 14), S.mat.ceramic("#2e5e3a"));
      crown.scale.set(1.35 * s, 0.5 * s, 1.1 * s);
      crown.position.set(x, y, 0);
      crown.castShadow = true;
      pine.add(crown);
    }
    pine.position.set(-2.75, 0, -1.35);
    S.scene.add(pine);

    S.camera.fov = 38;
    S.camera.position.set(0.7, 2.3, 5.6);
    S.target.set(0, 1.45, 0);

    let appliedOn: boolean | null = null;
    return {
      update(t, on) {
        if (appliedOn !== on) {
          appliedOn = on;
          const src = on ? rough : smooth;
          for (let i = 0; i < pos.count * 3; i++) pos.array[i] = src[i]!;
          pos.needsUpdate = true;
          geo.computeVertexNormals();
          rockMat.flatShading = on;
          rockMat.needsUpdate = true;
        }
        // 1 ループで 1 回転して凹凸を一周見せる
        rock.rotation.y = (t / LOOP) * TAU;
      },
      hud(t, on) {
        return {
          tag: on ? "ノイズで凹凸の付いた岩肌" : "変位なしの滑らかな球",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on
              ? `変位の最大 ${fmt.num(maxDisp)} · 頂点 ${pos.count}`
              : `変位 0.00 · 頂点 ${pos.count}`,
          ],
        };
      },
      select: [rock],
    };
  },
};
export default demo;

// モーフ(形が溶けて別の形になる)(Three.js)
// 遷移の時刻の決め方は共通: ループ 10s、遷移は 2.0〜4.0s と 7.0〜9.0s の 2.0s ずつ、入れ替えは真ん中の 3.0s / 8.0s。
import * as THREE from "three";

/** ループの長さ(秒)。遷移は 2.0〜4.0s(A→B)と 7.0〜9.0s(B→A)の 2.0s ずつ */
export const LOOP = 10;

export type TransitionState = {
  /** ループ内の時刻 */
  x: number;
  /** 遷移の進行 0..1(遷移の外では 0) */
  p: number;
  /** ease inOutCubic を掛けた進行 */
  pe: number;
  /** 1 = A→B、-1 = B→A、0 = 遷移の外 */
  dir: number;
  /** 今見せる場面が B か(入れ替えは遷移の真ん中) */
  sceneB: boolean;
  /** B の混合比 0..1 */
  mix: number;
  /** 効果の強さの山 sin(πp)(遷移の外では 0) */
  amount: number;
};

const easeInOutCubic = (v: number): number => {
  const c = Math.min(1, Math.max(0, v));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

/** 時刻 t の遷移の状態。t だけで決まる */
export function transitionAt(t: number): TransitionState {
  const x = ((t % LOOP) + LOOP) % LOOP;
  let p = 0;
  let dir = 0;
  if (x >= 2 && x < 4) { p = (x - 2) / 2; dir = 1; }
  else if (x >= 7 && x < 9) { p = (x - 7) / 2; dir = -1; }
  const pe = easeInOutCubic(p);
  const sceneB = dir === 1 ? p >= 0.5 : dir === -1 ? p < 0.5 : x >= 4 && x < 7;
  const mix = dir === 1 ? pe : dir === -1 ? 1 - pe : sceneB ? 1 : 0;
  const amount = dir === 0 ? 0 : Math.sin(Math.PI * p);
  return { x, p, pe, dir, sceneB, mix, amount };
}

/**
 * 球と輪を同じ球面格子 (u, v) で表し、頂点同士を補間するモーフ。
 * 球: 半径 0.55。輪: 大半径 0.55・小半径 0.22。色も同じ進行で青緑→琥珀へ移る。
 */
export function createMorphHero() {
  const NU = 48;
  const NV = 32;
  const count = (NU + 1) * (NV + 1);
  const positions = new Float32Array(count * 3);
  const sphere = new Float32Array(count * 3);
  const torus = new Float32Array(count * 3);
  let k = 0;
  for (let j = 0; j <= NV; j++) {
    const v = (j / NV) * Math.PI * 2;
    for (let i = 0; i <= NU; i++) {
      const u = (i / NU) * Math.PI * 2;
      const phi = (j / NV) * Math.PI;
      sphere[k] = 0.55 * Math.sin(phi) * Math.cos(u);
      sphere[k + 1] = 0.55 * Math.cos(phi);
      sphere[k + 2] = 0.55 * Math.sin(phi) * Math.sin(u);
      const ring = 0.55 + 0.22 * Math.cos(v);
      torus[k] = ring * Math.cos(u);
      torus[k + 1] = 0.22 * Math.sin(v);
      torus[k + 2] = ring * Math.sin(u);
      k += 3;
    }
  }
  const index: number[] = [];
  for (let j = 0; j < NV; j++) {
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i;
      const b = a + 1;
      const c = a + NU + 1;
      const d = c + 1;
      index.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(index);
  const colorA = new THREE.Color("#3fd8c7");
  const colorB = new THREE.Color("#ffb056");
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorA.clone(),
    roughness: 0.35,
    clearcoat: 0.4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return {
    mesh,
    /** m: 0 = 球、1 = 輪 */
    set(m: number) {
      for (let i = 0; i < count * 3; i++) {
        positions[i] = sphere[i]! + (torus[i]! - sphere[i]!) * m;
      }
      geo.attributes.position!.needsUpdate = true;
      geo.computeVertexNormals();
      mat.color.copy(colorA).lerp(colorB, m);
    },
  };
}

/**
 * 場面の素材を複製して透明化できるようにする。
 * 共有素材をそのまま触ると舞台全体が透けるので、必ず複製してから使う。
 */
export function prepareDissolve(group: THREE.Object3D): THREE.Material[] {
  const mats: THREE.Material[] = [];
  group.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const cloned = (mesh.material as THREE.Material).clone();
    cloned.transparent = true;
    mesh.material = cloned;
    mats.push(cloned);
  });
  return mats;
}

/** 不透明度を振る。混ざっている間だけ深度書き込みを切って、奥行きの乱れを抑える */
export function setGroupOpacity(mats: THREE.Material[], opacity: number): void {
  for (const m of mats) {
    m.opacity = opacity;
    m.depthWrite = opacity > 0.98;
  }
}

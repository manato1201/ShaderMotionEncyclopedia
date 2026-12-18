// 潰れて戻るソフトボディ・形状マッチング(Three.js)
// ゼリーの立方体をプレスで潰す。on は元の形への復元(形状マッチング)が
// 働き、プレスが上がるとぷるぷる揺れながら立方体へ戻る。
// off は復元が弱く、潰れた形のままゆっくりしか戻らない。
import * as THREE from "three";
import { clamp, ease, keyframes, phase } from "../../kit/math";

export const LOOP = 4;
const SIZE = 1.05;

/** 潰れ具合 0..1(1=元の高さ)。プレスの動きに追従する */
const pressDepth = keyframes([
  [0, 0], [0.7, 0], [1.5, 1, ease.inOutCubic], [2.0, 1], [2.7, 0, ease.inOutCubic], [4, 0],
]);

export type JellyState = { height: number; squashPct: number; recovered: number };
export function jellyState(t: number, on: boolean): JellyState {
  const lt = phase(t, LOOP) * LOOP;
  const press = pressDepth(lt);
  let height: number;
  if (press > 0) {
    height = 1 - press * 0.58;
  } else if (lt < 0.7) {
    height = 1;
  } else if (on) {
    // 減衰振動で元の形へ引き戻される
    const dt = lt - 2.7;
    height = 1 - 0.58 * Math.exp(-dt * 3.2) * Math.cos(dt * 11);
    if (lt > 3.9) height = 1;
  } else {
    // 復元なし: ループ終わりまでに少しだけ戻る
    const dt = clamp((lt - 2.7) / 1.3);
    height = 0.42 + 0.58 * dt * dt;
  }
  return {
    height,
    squashPct: (1 - height) * 100,
    recovered: clamp((height - 0.42) / 0.58),
  };
}

export function createJellyPress() {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.55, metalness: 0.6 });
  for (const x of [-1.05, 1.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 0.14), frameMat);
    post.position.set(x, 1.45, -0.55);
    post.castShadow = true;
    group.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.3), frameMat);
  beam.position.set(0, 2.92, -0.55);
  group.add(beam);
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.7),
    new THREE.MeshStandardMaterial({ color: "#4a4d52", roughness: 0.8 }));
  table.position.y = 0.42;
  table.castShadow = table.receiveShadow = true;
  group.add(table);
  for (const x of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 1.4), frameMat);
    leg.position.set(x, 0.21, 0);
    group.add(leg);
  }

  // プレス板と軸
  const press = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.5),
    new THREE.MeshStandardMaterial({ color: "#8d939b", roughness: 0.35, metalness: 0.8 }));
  plate.castShadow = true;
  press.add(plate);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 18), frameMat);
  rod.position.set(0, 0.6, -0.55);
  press.add(rod);
  group.add(press);

  // ゼリー立方体(頂点変形で膨らむ)
  const geo = new THREE.BoxGeometry(SIZE, SIZE, SIZE, 14, 14, 14);
  const base = (geo.getAttribute("position").array as Float32Array).slice();
  const jelly = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    color: "#ff8f6b", roughness: 0.25, transmission: 0.35, thickness: 0.8,
    emissive: new THREE.Color("#7a2c14"), emissiveIntensity: 0.25,
  }));
  jelly.castShadow = true;
  group.add(jelly);
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#1c1410", roughness: 0.35 });
  const eyes: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), eyeMat);
    group.add(eye);
    eyes.push(eye);
    void side;
  }

  const tableTop = 0.49;
  return {
    group,
    update(t: number, on: boolean) {
      const lt = phase(t, LOOP) * LOOP;
      const s = jellyState(t, on);
      const h = s.height;
      const pos = geo.getAttribute("position") as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = base[i]!, by = base[i + 1]!, bz = base[i + 2]!;
        const v = by / SIZE + 0.5; // 0=底 1=天
        const bulge = 1 + (1 - h) * 0.62 * Math.sin(v * Math.PI);
        arr[i] = bx * bulge;
        arr[i + 1] = (by + SIZE / 2) * h;
        arr[i + 2] = bz * bulge;
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      jelly.position.y = tableTop;
      const pressY = tableTop + SIZE * Math.max(h, 1 - pressDepth(lt) * 0.58) + 0.07;
      press.position.y = Math.max(pressY, tableTop + SIZE * h + 0.07);
      eyes.forEach((eye, i) => {
        const side = i === 0 ? -1 : 1;
        const bulge = 1 + (1 - h) * 0.5;
        eye.position.set(side * 0.2 * bulge, tableTop + SIZE * h * 0.68, (SIZE / 2) * bulge + 0.01);
        eye.scale.y = 0.4 + h * 0.6;
      });
    },
  };
}

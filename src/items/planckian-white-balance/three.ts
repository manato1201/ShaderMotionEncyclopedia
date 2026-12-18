// 色温度とホワイトバランス補正(Three.js)
// 食卓の上の白いマグと色とりどりの小物。照明の色温度が 2700K(電球)から
// 6500K(昼光)へ移る。off は色被りがそのまま残り、
// on は色温度に合わせた補正ゲインで白が中立に戻る。
import * as THREE from "three";
import { TAU, clamp, phase } from "../../kit/math";

export const LOOP = 10;
export const K_MIN = 2700;
export const K_MAX = 6500;

/** 照明の色温度。1 ループで往復 */
export function illuminantK(t: number): number {
  const c = 0.5 - 0.5 * Math.cos(phase(t, LOOP) * TAU);
  return K_MIN + (K_MAX - K_MIN) * c;
}

/** 色温度 → 光の色(sRGB 0..1 の近似) */
export function kelvinColor(kelvin: number): THREE.Color {
  const t = clamp(kelvin, 1000, 12000) / 100;
  const r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.133);
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  const c = (v: number) => clamp(v / 255);
  return new THREE.Color().setRGB(c(r), c(g), c(b), THREE.SRGBColorSpace);
}

export type WbState = { kelvin: number; whiteHex: string; gains: [number, number, number] };
export function wbState(t: number, on: boolean): WbState {
  const kelvin = illuminantK(t);
  const light = kelvinColor(kelvin);
  // 補正ゲイン: 光の色の逆数(緑を基準に正規化)
  const gains: [number, number, number] = [
    light.g / Math.max(light.r, 0.01), 1, light.g / Math.max(light.b, 0.01),
  ];
  const white = on
    ? new THREE.Color(1, 1, 1)
    : light.clone();
  return { kelvin, whiteHex: `#${white.getHexString(THREE.SRGBColorSpace)}`, gains };
}

export function createTableScene() {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#7a5a3d", roughness: 0.75 });
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 2.0), wood);
  table.position.y = 0.86;
  table.castShadow = table.receiveShadow = true;
  group.add(table);
  for (const [x, z] of [[-1.6, -0.8], [1.6, -0.8], [-1.6, 0.8], [1.6, 0.8]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.86, 0.12), wood);
    leg.position.set(x, 0.43, z);
    group.add(leg);
  }
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.03, 1.5),
    new THREE.MeshStandardMaterial({ color: "#f2efe8", roughness: 0.9 }));
  cloth.position.y = 0.94;
  cloth.receiveShadow = true;
  group.add(cloth);

  const white = new THREE.MeshStandardMaterial({ color: "#f7f5f0", roughness: 0.35 });
  // 白いマグ
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.42, 36), white);
  mug.position.set(-0.75, 1.17, 0.15);
  mug.castShadow = true;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 12, 32, Math.PI), white);
  handle.position.set(-0.97, 1.17, 0.15);
  handle.rotation.z = Math.PI / 2;
  group.add(mug, handle);
  // 白い皿と赤いリンゴ
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.06, 40), white);
  plate.position.set(0.25, 0.99, 0.3);
  plate.castShadow = true;
  const apple = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 24),
    new THREE.MeshStandardMaterial({ color: "#c93a2e", roughness: 0.35 }));
  apple.position.set(0.25, 1.18, 0.3);
  apple.castShadow = true;
  group.add(plate, apple);
  // 青い本と緑の観葉
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.45),
    new THREE.MeshStandardMaterial({ color: "#2e5f9e", roughness: 0.7 }));
  book.position.set(1.05, 1.0, -0.25);
  book.rotation.y = -0.4;
  book.castShadow = true;
  group.add(book);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 28),
    new THREE.MeshStandardMaterial({ color: "#b5543f", roughness: 0.85 }));
  pot.position.set(-0.15, 1.11, -0.45);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1),
    new THREE.MeshStandardMaterial({ color: "#3a7a4a", roughness: 0.95, flatShading: true }));
  leaves.position.set(-0.15, 1.52, -0.45);
  leaves.castShadow = true;
  group.add(pot, leaves);
  // 白い紙
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.015, 0.5), white);
  paper.position.set(0.95, 0.97, 0.42);
  paper.rotation.y = 0.25;
  group.add(paper);

  // ホワイトバランスカード(白とグレーのパッチ。補正の基準が目で読める実物)
  const card = new THREE.Group();
  const cardBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.03), white);
  cardBody.castShadow = true;
  card.add(cardBody);
  ["#c8c8c8", "#8a8a8a", "#4a4a4a"].forEach((hex, i) => {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.012),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85 }));
    patch.position.set(-0.22 + i * 0.22, -0.1, 0.022);
    card.add(patch);
  });
  card.position.set(0.72, 1.22, -0.62);
  card.rotation.set(-0.18, -0.35, 0);
  group.add(card);

  // ペンダント照明(色温度が変わる光源そのもの)
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.5, 0.45, 40, 1, true),
    new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.5, side: THREE.DoubleSide }));
  shade.position.y = 3.05;
  group.add(shade);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: "#16181c", roughness: 0.8 }));
  cord.position.y = 3.85;
  group.add(cord);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: "#fff6e0", emissive: new THREE.Color("#ffb056"), emissiveIntensity: 4, roughness: 0.4,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 20), bulbMat);
  bulb.position.y = 2.88;
  group.add(bulb);
  const lamp = new THREE.PointLight("#ffb056", 26, 0, 2);
  lamp.position.y = 2.8;
  lamp.castShadow = true;
  group.add(lamp);

  return {
    group,
    update(t: number, on: boolean) {
      const kelvin = illuminantK(t);
      const light = kelvinColor(kelvin);
      bulbMat.emissive.copy(light);
      if (on) {
        // 補正: 光へ逆ゲインを掛けて白を中立へ戻す(電球の見た目の色は残す)
        const corrected = new THREE.Color(
          Math.min(1, light.r * (light.g / Math.max(light.r, 0.01))),
          light.g,
          Math.min(1, light.b * (light.g / Math.max(light.b, 0.01))),
        );
        lamp.color.copy(corrected);
      } else {
        lamp.color.copy(light);
      }
    },
  };
}

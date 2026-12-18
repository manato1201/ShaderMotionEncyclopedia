/* まばたきと視線の跳躍(Three.js)
   注視対象4点へ視線を0.09秒で跳ばせ、まばたきの閉じを跳躍の中心に重ねる最小構成。
   off は滑らかな追従で、まばたきは区間の真ん中にずれる。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const SACCADE_SEC = 0.09;
export const TARGETS = [-0.45, -0.15, 0.2, 0.5];
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);
const smooth = (a: number, b: number, x: number): number => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/** 視線位置とまぶたの閉じ具合(0=開,1=閉) */
export function gazeAt(t: number, on: boolean): { x: number; lid: number } {
  const ph = phase(t);
  const seg = Math.floor(ph * 4) % 4;
  const lt = ph * 4 - Math.floor(ph * 4); // 区間内の秒(1区間=1秒)
  const from = TARGETS[(seg + 3) % 4]!;
  const to = TARGETS[seg]!;
  const k = on ? smooth(0, SACCADE_SEC, lt) : smooth(0, 0.7, lt);
  const center = on ? SACCADE_SEC / 2 : 0.5;
  const lid = Math.exp(-(((lt - center) / 0.055) ** 2));
  return { x: from + (to - from) * k, lid };
}

export type BlinkSaccadeCoordination = { group: THREE.Group; update(t: number, on: boolean): void };

export function createBlinkSaccadeCoordination(): BlinkSaccadeCoordination {
  const group = new THREE.Group();
  const white = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 36, 24),
    new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.35 }),
  );
  white.scale.set(1.35, 0.82, 0.55);
  white.position.y = 1.3;
  group.add(white);
  const iris = new THREE.Mesh(
    new THREE.CircleGeometry(0.21, 32),
    new THREE.MeshStandardMaterial({ color: "#5a3d22", roughness: 0.4 }),
  );
  iris.position.set(0, 1.3, 0.36);
  group.add(iris);
  const pupil = new THREE.Mesh(
    new THREE.CircleGeometry(0.09, 24),
    new THREE.MeshBasicMaterial({ color: "#14100c" }),
  );
  pupil.position.set(0, 1.3, 0.37);
  group.add(pupil);
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.66, 36, 24),
    new THREE.MeshStandardMaterial({ color: "#d9a583", roughness: 0.7 }),
  );
  lid.scale.set(1.38, 0.85, 0.58);
  lid.position.set(0, 2.05, 0.02);
  group.add(lid);
  for (const tx of TARGETS) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 8),
      new THREE.MeshBasicMaterial({ color: "#e8b04b" }),
    );
    dot.position.set(tx * 1.6, 2.25, 0);
    group.add(dot);
  }
  return {
    group,
    update(t, on) {
      const g = gazeAt(t, on);
      iris.position.x = g.x;
      pupil.position.x = g.x;
      lid.position.y = 2.05 - g.lid * 0.78;
    },
  };
}

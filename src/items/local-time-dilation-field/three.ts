/* 中心だけ時間が遅い(時間膨張)(Three.js)
   芯の計算: 場所ごとの時間倍率で局所的に動きを遅らせる。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type LocalTimeDilationField = { group: THREE.Group; update(t: number, on: boolean): void };

/** 中心からの距離に対する時間倍率(中心で 0.16) */
export function timeRate(dist: number): number {
  return 1 - 0.84 * Math.exp(-((dist / 1.28) ** 2));
}

export function createLocalTimeDilationField(): LocalTimeDilationField {
  const group = new THREE.Group();
  const field = new THREE.Mesh(
    new THREE.SphereGeometry(1.28, 36, 24),
    new THREE.MeshBasicMaterial({ color: "#5cc8ff", transparent: true, opacity: 0.16, depthWrite: false }),
  );
  field.position.y = 1.4;
  group.add(field);
  const balls: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 24, 18),
      new THREE.MeshStandardMaterial({ color: ["#f2c14e", "#e76f51", "#8ecae6"][i], roughness: 0.35 }),
    );
    group.add(b);
    balls.push(b);
  }
  const hands: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const face = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.05, 28),
      new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.6 }),
    );
    face.rotation.x = Math.PI / 2;
    face.position.set(-1.9 + i * 1.9, 0.45, 0);
    group.add(face);
    const hand = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.24, 0.02),
      new THREE.MeshBasicMaterial({ color: "#22252b" }),
    );
    hand.geometry.translate(0, 0.1, 0);
    hand.position.set(face.position.x, 0.45, 0.05);
    group.add(hand);
    hands.push(hand);
  }
  return {
    group,
    update(t, on) {
      const ph = phase(t);
      field.visible = on;
      for (let i = 0; i < balls.length; i++) {
        const orbitR = 0.75 + i * 0.85;
        const rate = on ? timeRate(orbitR) : 1;
        // 位相を歪める: 微分が局所倍率に近づき、ループ両端では一致する
        const warped = ph - (0.134 * Math.sin(ph * TAU) * (1 - rate)) / Math.max(rate, 0.16) * rate;
        const a = warped * TAU * 2 + i * 2.1;
        balls[i]!.position.set(Math.cos(a) * orbitR, 1.4 + Math.sin(a) * orbitR * 0.45, Math.sin(a) * 0.4);
      }
      for (let i = 0; i < hands.length; i++) {
        const dist = Math.abs(-1.9 + i * 1.9);
        const rate = on ? timeRate(dist) : 1;
        const warped = ph - 0.134 * Math.sin(ph * TAU) * (1 - rate);
        hands[i]!.rotation.z = -warped * TAU * 2;
      }
    },
  };
}

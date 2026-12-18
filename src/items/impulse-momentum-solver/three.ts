/* 衝突の跳ね返り(インパルス)(Three.js)
   芯の計算: 接触の瞬間に速度だけを書き換えるインパルス法。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type ImpulseMomentumSolver = { group: THREE.Group; update(t: number, on: boolean): void };

export const RESTITUTION = 0.92;

export function createImpulseMomentumSolver(): ImpulseMomentumSolver {
  const group = new THREE.Group();
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.12, 2.2),
    new THREE.MeshStandardMaterial({ color: "#1e6b4a", roughness: 0.85 }),
  );
  table.position.y = 0.85;
  group.add(table);
  const ballA = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 28, 20),
    new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.25 }),
  );
  const ballB = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 28, 20),
    new THREE.MeshStandardMaterial({ color: "#c63b32", roughness: 0.25 }),
  );
  ballA.position.y = ballB.position.y = 1.25;
  group.add(ballA, ballB);
  return {
    group,
    update(t, on) {
      const u = phase(t);
      const v1 = 2.6;
      const v2 = -1.25;
      const start1 = -2.5;
      const start2 = 1.7;
      const contactT = (start2 - start1 - 0.68) / (v1 - v2);
      let x1: number;
      let x2: number;
      if (on && u >= contactT) {
        const j = (-(1 + RESTITUTION) * (v1 - v2)) / 2;
        x1 = start1 + v1 * contactT + (v1 + j) * (u - contactT);
        x2 = start2 + v2 * contactT + (v2 - j) * (u - contactT);
      } else if (on) {
        x1 = start1 + v1 * u;
        x2 = start2 + v2 * u;
      } else {
        // ばねで押し合う近似: めり込んでからゆっくり押し戻す
        const push = clamp((u - contactT) / 0.25);
        x1 = start1 + v1 * u + 0.85 * push * push;
        x2 = start2 + v2 * u - 0.5 * push * push;
      }
      ballA.position.x = x1;
      ballB.position.x = x2;
    },
  };
}

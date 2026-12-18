/* 速度を保つマッチ遷移(Three.js)
   昼と夜の背景を左右に並べ、ボールの位置・速度を境界の前後で連続させる最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const SPEED_X = 2.7;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** ボールの位置(on は場面の境界でも速度・軌道が連続、off は右の場面で跳ぶ) */
export function ballAt(t: number, on: boolean): THREE.Vector2 {
  const lt = ((t % LOOP) + LOOP) % LOOP;
  const u = lt / LOOP;
  const range = SPEED_X; // 2秒で -range から +range へ(水平速度 = range/s)
  const x = u < 0.5 ? -range + u * 4 * range : range - (u - 0.5) * 4 * range;
  const vx = u < 0.5 ? SPEED_X : -SPEED_X;
  const y = 0.55 + Math.abs(Math.sin((x + range) / range * Math.PI)) * 1.55;
  const jump = !on && x > 0 ? Math.sign(vx) * 0.7 : 0;
  return new THREE.Vector2(x + jump, y + (jump !== 0 ? 0.35 : 0));
}

export type VelocityContinuityTransition = { group: THREE.Group; update(t: number, on: boolean): void };

export function createVelocityContinuityTransition(): VelocityContinuityTransition {
  const group = new THREE.Group();
  const day = new THREE.Mesh(
    new THREE.PlaneGeometry(3.75, 3.4),
    new THREE.MeshStandardMaterial({ color: "#9fd3e8", roughness: 1 }),
  );
  day.position.set(-1.875, 1.55, -1.6);
  const night = new THREE.Mesh(
    new THREE.PlaneGeometry(3.75, 3.4),
    new THREE.MeshStandardMaterial({ color: "#1b2440", roughness: 1 }),
  );
  night.position.set(1.875, 1.55, -1.6);
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 20, 14),
    new THREE.MeshStandardMaterial({ color: "#e2574c", roughness: 0.5 }),
  );
  const ghosts: THREE.Mesh[] = [];
  for (let k = 0; k < 8; k++) {
    const ghost = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 14, 10),
      new THREE.MeshStandardMaterial({ color: "#f2a65a", transparent: true, opacity: 0.35 }),
    );
    ghosts.push(ghost);
    group.add(ghost);
  }
  group.add(day, night, ball);
  return {
    group,
    update(t, on) {
      const p = ballAt(t, on);
      ball.position.set(p.x, p.y, 0);
      for (let k = 0; k < ghosts.length; k++) {
        const gp = ballAt(t - (k + 1) * 0.09, on);
        ghosts[k]!.position.set(gp.x, gp.y, 0);
      }
    },
  };
}

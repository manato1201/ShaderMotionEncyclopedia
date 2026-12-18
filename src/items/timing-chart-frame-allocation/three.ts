/* タイミング配分(詰まりと開き)(Three.js)
   同じ姿勢列でもコマ配分で速度感が変わる。残像の間隔で配分を示す最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 4;
export const BOUNCES = 2;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** 配分を掛けたボールの高さ(頂点で詰まり、落下で開く) */
export function ballHeight(t: number, on: boolean): number {
  const cyc = ((phase(t) * BOUNCES) % 1 + 1) % 1;
  const d = Math.abs(cyc * 2 - 1);
  return on ? 0.35 + 1.45 * (1 - Math.pow(d, 2.2)) : 0.35 + 1.45 * (1 - d);
}

export type TimingChartFrameAllocation = { group: THREE.Group; update(t: number, on: boolean): void };

export function createTimingChartFrameAllocation(): TimingChartFrameAllocation {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.08, 1.0),
    new THREE.MeshStandardMaterial({ color: "#5a5148", roughness: 0.95 }),
  );
  ground.position.y = 0.24;
  group.add(ground);
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 20, 14),
    new THREE.MeshStandardMaterial({ color: "#e2574c", roughness: 0.5 }),
  );
  group.add(ball);
  const ghosts: THREE.Mesh[] = [];
  for (let k = 0; k < 9; k++) {
    const ghost = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 10),
      new THREE.MeshStandardMaterial({ color: "#f2a65a", transparent: true, opacity: 0.45 }),
    );
    ghosts.push(ghost);
    group.add(ghost);
  }
  return {
    group,
    update(t, on) {
      ball.position.set(-1.5, ballHeight(t, on), 0);
      for (let k = 0; k < ghosts.length; k++) {
        ghosts[k]!.position.set(-1.5 + (k + 1) * 0.34, ballHeight(t - (k + 1) * 0.072, on), 0);
      }
    },
  };
}

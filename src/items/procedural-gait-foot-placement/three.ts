/* 手続き的歩行の足配置(Three.js)
   足の置き場所を石段の高さに合わせて決め、接地中は足を固定する最小構成。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 8;
export const STEP_HEIGHT = 0.16;
export const STEP_WIDTH = 0.62;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

/** 石段の高さ関数 */
export function groundHeight(x: number): number {
  const step = Math.max(0, Math.min(8, Math.floor((x + 2.2) / STEP_WIDTH)));
  return step * STEP_HEIGHT;
}

/** 脚の位相から足位置を決める(接地中は固定、遊脚は弧) */
export function footAt(legPhase: number, bodyX: number, on: boolean): THREE.Vector2 {
  const stride = STEP_WIDTH * 2;
  const cycle = ((legPhase % 1) + 1) % 1;
  if (cycle < 0.55) {
    const k = cycle / 0.55;
    const x = bodyX + stride * (0.5 - k);
    return new THREE.Vector2(x, on ? groundHeight(x) : 0.35);
  }
  const k = (cycle - 0.55) / 0.45;
  const xFrom = bodyX - stride * 0.5;
  const xTo = bodyX + stride * 0.5 + stride * 0.55;
  const x = xFrom + (xTo - xFrom) * k;
  const yFrom = on ? groundHeight(xFrom) : 0.35;
  const yTo = on ? groundHeight(xTo) : 0.35;
  return new THREE.Vector2(x, yFrom + (yTo - yFrom) * k + Math.sin(k * Math.PI) * 0.22);
}

export type ProceduralGaitFootPlacement = { group: THREE.Group; update(t: number, on: boolean): void };

export function createProceduralGaitFootPlacement(): ProceduralGaitFootPlacement {
  const group = new THREE.Group();
  for (let s = 0; s < 9; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(STEP_WIDTH, 0.10 + s * STEP_HEIGHT, 1.1),
      new THREE.MeshStandardMaterial({ color: "#6b6259", roughness: 0.95 }),
    );
    step.position.set(-2.2 + (s + 0.5) * STEP_WIDTH, (0.10 + s * STEP_HEIGHT) / 2 - 0.10, 0);
    group.add(step);
  }
  const hips = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.30, 0.34),
    new THREE.MeshStandardMaterial({ color: "#3a6ea5", roughness: 0.65 }),
  );
  group.add(hips);
  const legs: THREE.Mesh[] = [];
  const feet: THREE.Mesh[] = [];
  for (let leg = 0; leg < 2; leg++) {
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.085, 1, 10),
      new THREE.MeshStandardMaterial({ color: leg === 0 ? "#2e4a6b" : "#52779e", roughness: 0.7 }),
    );
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.09, 0.20),
      new THREE.MeshStandardMaterial({ color: "#b03a2e", roughness: 0.6 }),
    );
    legs.push(thigh);
    feet.push(foot);
    group.add(thigh, foot);
  }
  return {
    group,
    update(t, on) {
      const ph = phase(t);
      const bodyX = -1.55 + ph * 3.1;
      const hipY = groundHeight(bodyX) + 1.02 + Math.abs(Math.sin(ph * TAU * 4)) * 0.045;
      hips.position.set(bodyX, hipY, 0);
      for (let leg = 0; leg < 2; leg++) {
        const foot = footAt(ph * 4 + leg * 0.5, bodyX, on);
        feet[leg]!.position.set(foot.x, foot.y + 0.045, leg === 0 ? 0.16 : -0.16);
        const midX = (bodyX + foot.x) / 2;
        const midY = (hipY + foot.y) / 2;
        legs[leg]!.position.set(midX, midY, leg === 0 ? 0.16 : -0.16);
        legs[leg]!.scale.y = Math.hypot(foot.x - bodyX, foot.y - hipY);
        legs[leg]!.rotation.z = Math.atan2(foot.y - hipY, foot.x - bodyX) - Math.PI / 2;
      }
    },
  };
}

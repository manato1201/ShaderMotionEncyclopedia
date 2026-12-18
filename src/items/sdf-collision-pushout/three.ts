// 形にめり込まない粒子の押し戻し・SDF 衝突(Three.js)
// トーラスの彫像へ粒子の流れがぶつかる。on は符号付き距離場(SDF)の値と
// 勾配で、めり込んだ分だけ最短方向へ押し戻すので粒が表面を滑って避ける。
// off は押し戻しがなく、粒が彫像をそのまま通り抜ける。
import * as THREE from "three";
import { phase, rng } from "../../kit/math";

export const LOOP = 6;
export const PARTICLES = 260;
const RING_R = 1.02;
const TUBE_R = 0.4;
const CENTER = new THREE.Vector3(0, 1.55, 0);
const PARTICLE_R = 0.055;

/** トーラスの符号付き距離(負=内側) */
export function torusSdf(p: THREE.Vector3): number {
  const dx = p.x - CENTER.x, dy = p.y - CENTER.y, dz = p.z - CENTER.z;
  const ring = Math.hypot(dx, dy) - RING_R;
  return Math.hypot(ring, dz) - TUBE_R;
}
function torusGrad(p: THREE.Vector3): THREE.Vector3 {
  const e = 0.001;
  const g = new THREE.Vector3(
    torusSdf(p.clone().add(new THREE.Vector3(e, 0, 0))) - torusSdf(p.clone().add(new THREE.Vector3(-e, 0, 0))),
    torusSdf(p.clone().add(new THREE.Vector3(0, e, 0))) - torusSdf(p.clone().add(new THREE.Vector3(0, -e, 0))),
    torusSdf(p.clone().add(new THREE.Vector3(0, 0, e))) - torusSdf(p.clone().add(new THREE.Vector3(0, 0, -e))),
  );
  return g.normalize();
}

type Lane = { y: number; z: number; offset: number; speed: number };
const LANES: Lane[] = (() => {
  const rand = rng(53);
  return Array.from({ length: PARTICLES }, () => ({
    y: 0.35 + rand() * 2.5,
    z: (rand() - 0.5) * 1.5,
    offset: rand() * 7.6,
    speed: 1.05 + rand() * 0.35,
  }));
})();

export type PushState = { inside: number; maxPush: number };
export function pushState(t: number, on: boolean): PushState {
  let inside = 0, maxPush = 0;
  const lt = phase(t, LOOP) * LOOP;
  for (const lane of LANES) {
    const x = -3.8 + ((lane.offset + lane.speed * lt) % 7.6);
    const sdf = torusSdf(new THREE.Vector3(x, lane.y, lane.z));
    if (sdf < PARTICLE_R) {
      inside++;
      maxPush = Math.max(maxPush, PARTICLE_R - sdf);
    }
  }
  return { inside: on ? 0 : inside, maxPush: on ? maxPush : 0 };
}

export function createParticleFlow() {
  const group = new THREE.Group();
  const statue = new THREE.Mesh(
    new THREE.TorusGeometry(RING_R, TUBE_R, 36, 84),
    new THREE.MeshStandardMaterial({ color: "#3f8fb5", roughness: 0.32, metalness: 0.1 }),
  );
  statue.position.copy(CENTER);
  statue.castShadow = statue.receiveShadow = true;
  group.add(statue);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.5, 40),
    new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.85 }));
  plinth.position.y = 0.25;
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);
  const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 16),
    new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.6, metalness: 0.5 }));
  strut.position.y = 0.8;
  group.add(strut);

  const inst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(PARTICLE_R, 14, 10),
    new THREE.MeshStandardMaterial({ roughness: 0.4, emissiveIntensity: 0.55 }),
    PARTICLES,
  );
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(inst);
  const m = new THREE.Matrix4();
  const baseCol = new THREE.Color("#ffb056");
  const pushedCol = new THREE.Color("#3fd8c7");

  return {
    group,
    update(t: number, on: boolean) {
      const lt = phase(t, LOOP) * LOOP;
      LANES.forEach((lane, i) => {
        const x = -3.8 + ((lane.offset + lane.speed * lt) % 7.6);
        const p = new THREE.Vector3(x, lane.y, lane.z);
        const sdf = torusSdf(p);
        let pushed = 0;
        if (on && sdf < PARTICLE_R) {
          pushed = PARTICLE_R - sdf;
          p.addScaledVector(torusGrad(p), pushed);
        }
        m.makeTranslation(p.x, p.y, p.z);
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, pushed > 0.01 ? pushedCol : baseCol);
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    },
  };
}

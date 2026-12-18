/* ヒットストップ(当たった瞬間の静止)(Three.js)
   接触時刻の直後だけ素材時刻の進みを止める時間写像(ヒットストップ)の芯。凍結区間では姿勢が同じ値に張り付く。
   update(t, on) の t は秒、on=false が比較の off。ループ 6s で頭と尻が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 6;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));

export type HitStopFreezeImpact = { group: THREE.Group; update(t: number, on: boolean): void };

export function createHitStopFreezeImpact(): HitStopFreezeImpact {
  const group = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18),
    new THREE.MeshStandardMaterial({ color: "#ffd166", roughness: 0.35 }));
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.8, 1.2),
    new THREE.MeshStandardMaterial({ color: "#118ab2", roughness: 0.5 }));
  wall.position.set(1.15, 0.9, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 10, 40),
    new THREE.MeshBasicMaterial({ color: "#fff3c4", transparent: true, opacity: 0 }));
  ring.position.set(0.85, 0.95, 0);
  group.add(ball, wall, ring);
  return { group, update(t, on) {
    const ph = phase(t);
    const impact = 0.45; const freeze = 0.13;
    // 接触直後だけ素材時刻を止める時間写像
    const frozen = on ? clamp((ph - impact) / freeze) * freeze : 0;
    const src = ph - frozen;
    ball.position.set(-1.5 + src * 2.35, 0.95 + Math.sin(src * Math.PI) * 0.25, 0);
    const inFreeze = on && ph >= impact && ph < impact + freeze;
    (ring.material as THREE.MeshBasicMaterial).opacity = inFreeze ? 0.95 : 0;
    ring.scale.setScalar(inFreeze ? 1 + (ph - impact) / freeze * 0.7 : 1);
  } };
}

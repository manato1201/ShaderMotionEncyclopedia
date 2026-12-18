/* オニオンスキン(前後コマの重ね表示)(Three.js)
   芯の計算: 前後コマを不透明度を落として重ねる。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type OnionSkinningPreview = { group: THREE.Group; update(t: number, on: boolean): void };

export const FPS = 24;
export const GHOST_FRAMES = 7;

function poseAt(ph: number): THREE.Vector3 {
  return new THREE.Vector3(-2.4 + ph * 4.8, 1.1 + Math.sin(ph * TAU) * 0.85, 0);
}

export function createOnionSkinningPreview(): OnionSkinningPreview {
  const group = new THREE.Group();
  const ghosts: THREE.Mesh[] = [];
  for (let i = -GHOST_FRAMES; i <= GHOST_FRAMES; i++) {
    const isCurrent = i === 0;
    const mat = new THREE.MeshStandardMaterial({
      color: isCurrent ? "#2b2f36" : i < 0 ? "#3d7bd6" : "#d65a3d",
      transparent: !isCurrent,
      opacity: isCurrent ? 1 : 0.34 - Math.abs(i) * 0.035,
      roughness: 0.5,
      depthWrite: isCurrent,
    });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.62, 6, 16), mat);
    group.add(body);
    ghosts.push(body);
  }
  return {
    group,
    update(t, on) {
      const frame = Math.floor(phase(t) * FPS * LOOP) % (FPS * LOOP);
      for (let i = -GHOST_FRAMES; i <= GHOST_FRAMES; i++) {
        const m = ghosts[i + GHOST_FRAMES]!;
        m.visible = on || i === 0;
        const f = (((frame + (on ? i : 0)) % (FPS * LOOP)) + FPS * LOOP) % (FPS * LOOP);
        const pos = poseAt(f / (FPS * LOOP));
        m.position.copy(pos);
        m.rotation.z = Math.sin((f / (FPS * LOOP)) * TAU * 2) * 0.35;
      }
    },
  };
}

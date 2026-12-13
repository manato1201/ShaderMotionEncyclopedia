// 短縮(向きで見かけの長さが縮む)(Three.js)
// 長い物が視線の向きへ倒れると、画面上の長さは角度のコサインで縮む。実寸は変わらないのに短く見えるので、向きそのものが奥行きの手がかりになる。
import * as THREE from "three";

export const LOOP = 8;
/** 0 → 1 → 0 の往復(ループの頭と尻で一致) */
export const cycle = (t: number): number => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / LOOP);
/** カメラの横揺れ。視差で奥行きが読める */
export const swayX = (t: number): number => 0.35 * Math.cos((2 * Math.PI * t) / LOOP);
/** 並びの中の位置 0..1 */
export const depthT = (i: number, n: number): number => (n <= 1 ? 0 : i / (n - 1));
export const mat = (color: string, roughness = 0.5): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });

export const BEAM_LENGTH = 3.6;
export const MAX_ANGLE_DEG = 68;
/** 時刻 t の倒れ角(度)。on のときだけ視線へ倒れる */
export function angleAt(t: number, on: boolean): number {
  return on ? MAX_ANGLE_DEG * cycle(t) : 0;
}
export function apparentLength(t: number, on: boolean): number {
  return BEAM_LENGTH * Math.cos(THREE.MathUtils.degToRad(angleAt(t, on)));
}
export function createForeshortening() {
  const group = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.position.set(0, 1.15, -0.6);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(BEAM_LENGTH, 0.26, 0.26), mat("#ffb056", 0.45));
  beam.castShadow = beam.receiveShadow = true;
  pivot.add(beam);
  for (const x of [-BEAM_LENGTH / 2, BEAM_LENGTH / 2]) {
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), mat("#e4dfd6", 0.45));
    end.position.x = x;
    end.castShadow = true;
    pivot.add(end);
  }
  group.add(pivot);
  const ghost = new THREE.Mesh(
    new THREE.BoxGeometry(BEAM_LENGTH, 0.3, 0.3),
    new THREE.MeshBasicMaterial({ color: "#8d939b", wireframe: true, transparent: true, opacity: 0.5 }),
  );
  ghost.position.copy(pivot.position);
  group.add(ghost);
  for (let i = 0; i < 3; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 0.3), mat("#2a2d33", 0.8));
    post.position.set(-2.6 + i * 2.6, 1.1, -3.4);
    post.castShadow = post.receiveShadow = true;
    group.add(post);
  }
  return {
    group,
    update(t: number, on: boolean) {
      pivot.rotation.y = THREE.MathUtils.degToRad(angleAt(t, on));
      ghost.visible = on;
    },
  };
}

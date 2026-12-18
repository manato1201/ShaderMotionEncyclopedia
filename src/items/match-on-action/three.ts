/* 動作の途中で切ってつなぐ(Three.js)
   芯の計算: 動作の位相を連続に保ったまま画を切り替える。
   デモ本体(demo.ts)とは別の最小再現。時間 t と比較の on だけで決め、ループの頭と尻で絵が一致する。 */
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const LOOP = 10;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * u);

export type MatchOnAction = { group: THREE.Group; update(t: number, on: boolean): void };

export function createMatchOnAction(): MatchOnAction {
  const group = new THREE.Group();
  const indoor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.4),
    new THREE.MeshStandardMaterial({ color: "#c9b896", roughness: 0.95 }),
  );
  indoor.position.set(0, 2.0, -1.2);
  group.add(indoor);
  const rooftop = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.4),
    new THREE.MeshStandardMaterial({ color: "#7fb2dd", roughness: 0.95 }),
  );
  rooftop.position.set(0, 2.0, -1.25);
  group.add(rooftop);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.12, 2.4),
    new THREE.MeshStandardMaterial({ color: "#6b6257", roughness: 0.9 }),
  );
  floor.position.y = 0.35;
  group.add(floor);
  const figure = new THREE.Group();
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.21, 0.55, 6, 16),
    new THREE.MeshStandardMaterial({ color: "#38618c", roughness: 0.55 }),
  );
  torso.position.y = 0.55;
  figure.add(torso);
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 22, 16),
    new THREE.MeshStandardMaterial({ color: "#f2c9a4", roughness: 0.6 }),
  );
  headMesh.position.y = 1.22;
  figure.add(headMesh);
  const legL = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.5, 4, 12),
    new THREE.MeshStandardMaterial({ color: "#2e3238", roughness: 0.6 }),
  );
  legL.geometry.translate(0, -0.3, 0);
  legL.position.set(-0.13, 0.25, 0);
  figure.add(legL);
  const legR = legL.clone();
  legR.position.x = 0.13;
  figure.add(legR);
  group.add(figure);
  return {
    group,
    update(t, on) {
      const ph = phase(t);
      // on: 跳躍の途中で背景が切り替わる / off: 着地して止まってから切り替わる
      const jumpPh = on ? ph : (ph * 2) % 1;
      const cut = ph >= 0.5;
      indoor.visible = !cut;
      rooftop.visible = cut;
      const x = -2.6 + ph * 5.2;
      const air = jumpPh < 0.85 ? 4 * jumpPh * (1 - jumpPh) : 0;
      figure.position.set(x, 0.41 + air * 1.15, 0);
      figure.rotation.z = Math.sin(jumpPh * TAU) * 0.12;
      legL.rotation.z = Math.sin(jumpPh * TAU) * 0.55;
      legR.rotation.z = -Math.sin(jumpPh * TAU) * 0.55;
    },
  };
}

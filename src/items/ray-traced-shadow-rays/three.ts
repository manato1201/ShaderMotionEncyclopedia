/* 細い格子でも崩れない硬い影=シャドウレイ(Three.js)
   格子フェンス越しに太陽光が差し、地面と人形に格子状の影が落ちる実景。
   光源への直線を直接調べる影(シャドウレイ)では、細い格子でも影の縁が
   硬く正確に出る。off では遮蔽を調べないので光が格子を素通りし、影が消える。
   格子がゆっくり向きを変え、影が地面を移動する。 */
import * as THREE from "three";

export const LOOP = 6;

export type ShadowRays = {
  group: THREE.Group;
  slats: THREE.Mesh[];
  state: { fenceDeg: number };
  update(t: number, on: boolean): void;
};

export function createShadowRays(): ShadowRays {
  const group = new THREE.Group();
  const state = { fenceDeg: 0 };
  const slats: THREE.Mesh[] = [];

  // 格子フェンス(縦横の細い格子)。奥に立て、背後の太陽の影を手前の地面中央へ落とす
  const fence = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#8a6844", roughness: 0.85 });
  const woodDark = new THREE.MeshStandardMaterial({ color: "#6b4f30", roughness: 0.9 });
  for (let i = 0; i < 9; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 2.6, 0.06), i % 2 ? wood : woodDark);
    bar.position.set(-1.6 + i * 0.4, 1.3, 0);
    bar.castShadow = true;
    bar.receiveShadow = true;
    fence.add(bar);
    slats.push(bar);
  }
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.095, 0.06), woodDark);
    bar.position.set(0, 0.35 + i * 0.55, 0.01);
    bar.castShadow = true;
    bar.receiveShadow = true;
    fence.add(bar);
    slats.push(bar);
  }
  for (const sx of [-1.78, 1.78]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.14), woodDark);
    post.position.set(sx, 1.42, 0);
    post.castShadow = true;
    fence.add(post);
    slats.push(post);
  }
  fence.position.set(-0.4, 0, -1.55);
  fence.rotation.y = 0.32;
  group.add(fence);

  // 影を受ける白い地面の板(格子の影が読める明るさ)
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 0.06, 5.5),
    new THREE.MeshStandardMaterial({ color: "#e2dbc9", roughness: 0.95 }),
  );
  ground.position.set(0.3, 0.03, 0.4);
  ground.receiveShadow = true;
  group.add(ground);

  // 影の中に立つ人形と壺(影が形の上でも崩れないことを見る)
  const figureMat = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.45 });
  const figure = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.5, 8, 24), figureMat);
  torso.position.y = 1.05;
  torso.scale.set(1.15, 1, 0.78);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 28, 20), figureMat);
  head.position.y = 1.62;
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), figureMat);
  hips.scale.set(1.2, 0.7, 0.9);
  hips.position.y = 0.72;
  figure.add(torso, head, hips);
  for (const sx of [-0.11, 0.11]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.5, 8, 18), figureMat);
    leg.position.set(sx, 0.36, 0);
    figure.add(leg);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.44, 8, 18), figureMat);
    arm.position.set(sx * 2.6, 1.02, 0);
    arm.rotation.z = sx > 0 ? 0.1 : -0.1;
    figure.add(arm);
  }
  figure.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; }
  });
  figure.position.set(0.75, 0.06, 0.55);
  figure.rotation.y = -0.4;
  group.add(figure);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.22, 0.55, 28),
    new THREE.MeshStandardMaterial({ color: "#a85f3d", roughness: 0.8 }),
  );
  pot.position.set(-0.85, 0.34, 0.95);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);
  const bush = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 28, 20),
    new THREE.MeshStandardMaterial({ color: "#4a7a4e", roughness: 1 }),
  );
  bush.position.set(-0.85, 0.82, 0.95);
  bush.castShadow = true;
  group.add(bush);

  return {
    group,
    slats,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 格子がゆっくり向きを変え、影が地面を移動する
      const swing = Math.sin(ph * Math.PI * 2) * 0.09;
      fence.rotation.y = 0.32 + swing;
      state.fenceDeg = (swing * 180) / Math.PI;
      for (const s of slats) s.castShadow = on;
    },
  };
}

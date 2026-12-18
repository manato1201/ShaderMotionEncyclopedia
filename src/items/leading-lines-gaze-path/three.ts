/* 誘導線で視線を主役へ運ぶ構図(Three.js)
   桟橋の実景。手すり・床板の継ぎ目・柱の列が一点(奥の光る扉と人影)へ集まる。
   on では誘導線が揃い、視線が自然に主役へ運ばれる。off では手すりと柱が消え、
   床板もばらばらの向きになって、主役が背景に埋もれる。カメラはゆっくり前進して戻る。 */
import * as THREE from "three";

export const LOOP = 5;

export type LeadingLines = {
  group: THREE.Group;
  state: { dolly: number };
  update(t: number, on: boolean): void;
};

export function createLeadingLines(): LeadingLines {
  const group = new THREE.Group();
  const state = { dolly: 0 };
  const wood = new THREE.MeshStandardMaterial({ color: "#7a5a3a", roughness: 0.85 });
  const woodDark = new THREE.MeshStandardMaterial({ color: "#543e28", roughness: 0.9 });
  const metal = new THREE.MeshStandardMaterial({ color: "#3a3f47", roughness: 0.5, metalness: 0.7 });

  // 桟橋の床板(奥へ向かう長い板)。off では向きがばらつく
  const planks: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.05, 9.5),
      i % 2 === 0 ? wood : woodDark,
    );
    plank.position.set(-1.44 + i * 0.36, 0.32, -2.2);
    plank.castShadow = true;
    plank.receiveShadow = true;
    group.add(plank);
    planks.push(plank);
  }
  // 桟橋の脚と水面
  for (let i = 0; i < 5; i++) {
    for (const sx of [-1.5, 1.5]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.7, 14), woodDark);
      leg.position.set(sx, 0.0, 1.8 - i * 2.1);
      group.add(leg);
    }
  }
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 18),
    new THREE.MeshStandardMaterial({ color: "#17384a", roughness: 0.25, metalness: 0.1 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.06, -3);
  water.receiveShadow = true;
  group.add(water);

  // 手すりと柱の列(誘導線の主役)。on のときだけ現れる
  const guides = new THREE.Group();
  for (const sx of [-1.62, 1.62]) {
    for (const ry of [1.28, 0.86]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 9.5, 14), metal);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(sx, ry, -2.2);
      rail.castShadow = true;
      guides.add(rail);
    }
    for (let i = 0; i < 6; i++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.0, 14), metal);
      post.position.set(sx, 0.82, 2.2 - i * 1.85);
      post.castShadow = true;
      guides.add(post);
      // 柱の頭の小さな灯り(奥ほど小さく見えるリズム)
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 18, 12),
        new THREE.MeshStandardMaterial({
          color: "#ffb056", emissive: "#ffb056", emissiveIntensity: 1.6, roughness: 0.4,
        }),
      );
      lamp.position.set(sx, 1.38, 2.2 - i * 1.85);
      guides.add(lamp);
    }
  }
  group.add(guides);

  // 主役: 奥の光る扉(門)と、その前の人影
  const gateMat = new THREE.MeshStandardMaterial({ color: "#2c3038", roughness: 0.7 });
  for (const sx of [-0.85, 0.85]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.7, 0.24), gateMat);
    pillar.position.set(sx, 1.67, -6.6);
    pillar.castShadow = true;
    group.add(pillar);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.26, 0.28), gateMat);
  lintel.position.set(0, 3.1, -6.6);
  lintel.castShadow = true;
  group.add(lintel);
  const doorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 2.62),
    new THREE.MeshStandardMaterial({
      color: "#3a2a14", emissive: "#ffb056", emissiveIntensity: 1.35, roughness: 0.9,
    }),
  );
  doorGlow.position.set(0, 1.63, -6.72);
  group.add(doorGlow);
  const silhouette = new THREE.Group();
  const silMat = new THREE.MeshStandardMaterial({ color: "#14161a", roughness: 1 });
  const sBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.62, 8, 20), silMat);
  sBody.position.y = 0.95;
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 24, 18), silMat);
  sHead.position.y = 1.58;
  silhouette.add(sBody, sHead);
  silhouette.position.set(0, 0.35, -6.15);
  group.add(silhouette);

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // カメラの前進量は demo 側。ここでは床板と誘導線の状態だけ決める
      state.dolly = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
      guides.visible = on;
      planks.forEach((plank, i) => {
        // off: 床板の向きがばらばらで、線が主役へ集まらない
        plank.rotation.y = on ? 0 : Math.sin(i * 2.7) * 0.16;
        plank.position.x = -1.44 + i * 0.36 + (on ? 0 : Math.sin(i * 4.1) * 0.09);
      });
      const glow = doorGlow.material as THREE.MeshStandardMaterial;
      glow.emissiveIntensity = 1.2 + Math.sin(ph * Math.PI * 4) * 0.18;
    },
  };
}

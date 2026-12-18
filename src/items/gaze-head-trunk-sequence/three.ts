// 振り向きの順序・視線→頭→体幹(Three.js)
// 左右へ飛ぶ光の蝶を追う胸像。on は視線(瞳)が先に動き、頭、体幹の順に
// 遅れて同じ方向へ回る。off は全身が同時に同じ位相で回る機械的な動き。
// 遅れは位相のずらしで作り、1 ループで左右 1 往復して頭と尻が一致する。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 5;
export type GazeState = { eyeDeg: number; headDeg: number; trunkDeg: number };

export function gazeState(t: number, on: boolean): GazeState {
  const ph = phase(t, LOOP);
  const s = (shift: number) => Math.sin((ph + shift) * TAU);
  if (on) {
    return {
      eyeDeg: THREE.MathUtils.radToDeg(0.34 * s(0.055)),
      headDeg: THREE.MathUtils.radToDeg(0.55 * s(-0.015)),
      trunkDeg: THREE.MathUtils.radToDeg(0.42 * s(-0.085)),
    };
  }
  return {
    eyeDeg: THREE.MathUtils.radToDeg(0.1 * s(0)),
    headDeg: THREE.MathUtils.radToDeg(0.55 * s(0)),
    trunkDeg: THREE.MathUtils.radToDeg(0.42 * s(0)),
  };
}

export function createGazeBust() {
  const group = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: "#7a4a6b", roughness: 0.75 });
  const skin = new THREE.MeshStandardMaterial({ color: "#e8c39a", roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#33241c", roughness: 0.85 });

  const trunk = new THREE.Group();
  trunk.position.y = 0.55;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.55, 10, 32), cloth);
  torso.scale.set(1.35, 1, 0.8);
  torso.position.y = 0.42;
  torso.castShadow = true;
  trunk.add(torso);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.55, 8, 20), cloth);
    arm.position.set(side * 0.52, 0.32, 0);
    arm.rotation.z = side * 0.18;
    arm.castShadow = true;
    trunk.add(arm);
  }
  group.add(trunk);

  const headG = new THREE.Group();
  headG.position.y = 1.02;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 20), skin);
  neck.position.y = -0.05;
  headG.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 44, 34), skin);
  head.scale.set(0.9, 1.12, 0.96);
  head.position.y = 0.3;
  head.castShadow = true;
  headG.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.315, 44, 24, 0, TAU, 0, Math.PI / 1.9), hairMat,
  );
  hair.scale.set(0.92, 1.1, 0.98);
  hair.position.set(0, 0.34, -0.03);
  hair.rotation.x = -0.25;
  headG.add(hair);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 16), skin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.26, 0.3);
  headG.add(nose);

  // 瞳(白目の中で動く)
  const pupils: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const white = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 24, 18),
      new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.35 }),
    );
    white.position.set(side * 0.11, 0.38, 0.255);
    headG.add(white);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 20, 14),
      new THREE.MeshStandardMaterial({ color: "#1c1410", roughness: 0.3 }),
    );
    pupil.position.set(side * 0.11, 0.38, 0.3);
    headG.add(pupil);
    pupils.push(pupil);
  }
  trunk.add(headG);

  // 追う対象: 光の蝶
  const butterfly = new THREE.Group();
  const wingMat = new THREE.MeshStandardMaterial({
    color: "#16181c", emissive: new THREE.Color("#ffb056"), emissiveIntensity: 2.2,
    roughness: 0.5, side: THREE.DoubleSide,
  });
  const wings: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), wingMat);
    wing.scale.set(1, 0.65, 1);
    wing.position.x = side * 0.13;
    butterfly.add(wing);
    wings.push(wing);
  }
  const bLight = new THREE.PointLight("#ffb056", 4, 0, 2);
  butterfly.add(bLight);
  group.add(butterfly);

  return {
    group,
    update(t: number, on: boolean) {
      const ph = phase(t, LOOP);
      const s = gazeState(t, on);
      trunk.rotation.y = THREE.MathUtils.degToRad(s.trunkDeg);
      headG.rotation.y = THREE.MathUtils.degToRad(s.headDeg);
      const eye = THREE.MathUtils.degToRad(s.eyeDeg);
      pupils.forEach((p, i) => {
        const side = i === 0 ? -1 : 1;
        p.position.x = side * 0.11 + Math.sin(eye) * 0.035;
        p.position.z = 0.3 - Math.abs(Math.sin(eye)) * 0.012;
      });
      const bx = Math.sin(ph * TAU) * 2.1;
      butterfly.position.set(bx, 1.95 + Math.sin(ph * TAU * 3) * 0.22, 1.7);
      const flap = Math.sin(ph * TAU * 14) * 0.85;
      wings[0]!.rotation.y = flap;
      wings[1]!.rotation.y = -flap;
    },
  };
}

// 空白のシルエットで先に見せる出現(Three.js)
// 舞台の壁に人物形の穴が開き、背後の暖かい光で輪郭だけが先に読める。
// そのあと実体の人物がその形に重なって現れ、前に歩み出る。
// off は穴のない壁の前へ人物が直接ポップインする。
import * as THREE from "three";
import { clamp, ease, phase, smoothstep } from "../../kit/math";

export const LOOP = 4;
export type RevealState = { label: string; silhouette: number; figure: number };
export function revealState(t: number, on: boolean): RevealState {
  const lt = phase(t, LOOP) * LOOP;
  return {
    label: lt < 1.2 ? "空白の輪郭だけ" : lt < 2.2 ? "実体が重なる" : lt < 3.4 ? "前に歩み出る" : "暗転",
    silhouette: on ? smoothstep(0, 0.5, lt) * (1 - smoothstep(3.4, 4, lt)) : 0,
    figure: smoothstep(1.2, 2.0, lt) * (1 - smoothstep(3.5, 4, lt)),
  };
}

/** 人物シルエットの輪郭点(頭の円+体) */
function silhouettePoints(): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  // 頭(円の上半分から右へ)
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1 - i / 10);
    pts.push(new THREE.Vector2(Math.cos(a) * 0.21, 1.78 + Math.sin(a) * 0.24));
  }
  pts.push(
    new THREE.Vector2(0.16, 1.5), new THREE.Vector2(0.52, 1.28),
    new THREE.Vector2(0.58, 0.72), new THREE.Vector2(0.4, 0.7),
    new THREE.Vector2(0.3, 1.05), new THREE.Vector2(0.27, 0.0),
    new THREE.Vector2(0.1, 0.0), new THREE.Vector2(0.05, 0.62),
    new THREE.Vector2(-0.05, 0.62), new THREE.Vector2(-0.1, 0.0),
    new THREE.Vector2(-0.27, 0.0), new THREE.Vector2(-0.3, 1.05),
    new THREE.Vector2(-0.4, 0.7), new THREE.Vector2(-0.58, 0.72),
    new THREE.Vector2(-0.52, 1.28), new THREE.Vector2(-0.16, 1.5),
  );
  return pts;
}

export function createSilhouetteStage() {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: "#232830", roughness: 0.9, side: THREE.DoubleSide });

  // 穴あきの壁
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-2.4, 0); wallShape.lineTo(2.4, 0);
  wallShape.lineTo(2.4, 3.0); wallShape.lineTo(-2.4, 3.0);
  wallShape.closePath();
  const hole = new THREE.Path(silhouettePoints());
  wallShape.holes.push(hole);
  const holedWall = new THREE.Mesh(new THREE.ShapeGeometry(wallShape), wallMat);
  holedWall.position.z = -0.6;
  holedWall.receiveShadow = true;
  group.add(holedWall);
  // 穴のない壁(off 用)
  const solidWall = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), wallMat);
  solidWall.position.set(0, 1.5, -0.6);
  solidWall.receiveShadow = true;
  group.add(solidWall);

  // 穴の背後の暖かい光
  const glowMat = new THREE.MeshStandardMaterial({
    color: "#2a1a0c", emissive: new THREE.Color("#ffb056"), emissiveIntensity: 0,
    roughness: 1,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.5), glowMat);
  glow.position.set(0, 1.25, -1.15);
  group.add(glow);
  const backLight = new THREE.PointLight("#ffb056", 0, 0, 2);
  backLight.position.set(0, 1.4, -0.9);
  group.add(backLight);

  // 実体の人物
  const figure = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({
    color: "#3f6fb5", roughness: 0.7, transparent: true,
  });
  const skin = new THREE.MeshStandardMaterial({
    color: "#e8c39a", roughness: 0.55, transparent: true,
  });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.5, 10, 28), cloth);
  torso.scale.set(1.25, 1, 0.75);
  torso.position.y = 1.18;
  torso.castShadow = true;
  figure.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 36, 28), skin);
  head.scale.set(0.9, 1.12, 0.96);
  head.position.y = 1.8;
  head.castShadow = true;
  figure.add(head);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.52, 8, 18), cloth);
    arm.position.set(side * 0.42, 1.05, 0);
    arm.rotation.z = side * 0.32;
    figure.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.55, 8, 18),
      new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.8, transparent: true }));
    leg.position.set(side * 0.16, 0.42, 0);
    figure.add(leg);
  }
  group.add(figure);
  const figureMats: THREE.MeshStandardMaterial[] = [];
  figure.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m) figureMats.push(m);
  });

  return {
    group,
    update(t: number, on: boolean) {
      const lt = phase(t, LOOP) * LOOP;
      const s = revealState(t, on);
      holedWall.visible = on;
      solidWall.visible = !on;
      glowMat.emissiveIntensity = s.silhouette * 2.6;
      backLight.intensity = s.silhouette * 16;
      // 人物: 穴の位置に重なって現れ、前に歩み出る
      const stepOut = ease.inOutCubic(clamp((lt - 2.2) / 1.1));
      figure.position.z = on ? -0.55 + stepOut * 1.5 : 0.55;
      figure.position.y = on ? Math.abs(Math.sin(stepOut * Math.PI * 2)) * 0.04 : 0;
      const pop = on ? 1 : ease.outBack(clamp((lt - 1.2) / 0.4));
      figure.scale.setScalar(Math.max(0.0001, pop));
      figureMats.forEach((m) => (m.opacity = s.figure));
      figure.visible = s.figure > 0.01;
    },
  };
}

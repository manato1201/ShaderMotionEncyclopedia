/* 肘が逆に曲がらない関節制限(Three.js)
   右を向いた人物が前方下の目標の玉へ腕を伸ばす。目標が下がるにつれ肘は
   伸び切った先で逆向き(過伸展)に曲がろうとする。on では肘が限界
   (まっすぐ=0°)で止まり、肩が余分に回って補う。off では肘が逆に折れる。
   armPoseAt が肩・肘・手の位置と角度を返し、デモ側が可動域コーン・
   禁止領域の赤い扇・逆向きゴースト・残像前腕を重ねる。 */
import * as THREE from "three";

export const LOOP = 5;
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

class Segment {
  readonly mesh: THREE.Mesh;
  private readonly up = V(0, 1, 0);
  private readonly dir = new THREE.Vector3();
  constructor(r: number, mat: THREE.Material) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.88, 1, 20), mat);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }
  set(a: THREE.Vector3, b: THREE.Vector3): void {
    this.dir.subVectors(b, a);
    const len = Math.max(this.dir.length(), 1e-4);
    this.mesh.position.addVectors(a, b).multiplyScalar(0.5);
    this.mesh.quaternion.setFromUnitVectors(this.up, this.dir.normalize());
    this.mesh.scale.set(1, len, 1);
  }
}

export type JointLimits = {
  group: THREE.Group;
  state: { elbowDeg: number; shoulderDeg: number };
  update(t: number, on: boolean): void;
};

export const UPPER = 0.52;
export const FORE = 0.48;
const SHOULDER = V(0.02, 1.42, 0.16);

export type ArmPose = {
  /** 上腕の向き(度、水平前方=0、下向きが負) */
  shoulderDeg: number;
  /** 肘の曲げ(度、屈曲が正、まっすぐ=0、逆向きが負) */
  elbowDeg: number;
  /** 制限がなければ肘が曲がりたい角度(度) */
  wantedDeg: number;
  /** 前腕の向き(度) */
  foreDeg: number;
  /** 制限がなければ前腕が向く向き(度、ゴースト用) */
  ghostDeg: number;
  shoulder: THREE.Vector3; elbow: THREE.Vector3; hand: THREE.Vector3;
  /** 制限がなければ肘から逆向きに折れる前腕の手先(ゴースト用) */
  ghostHand: THREE.Vector3; goal: THREE.Vector3;
};

const dirOf = (deg: number): THREE.Vector3 => {
  const a = (deg * Math.PI) / 180;
  return V(Math.cos(a), Math.sin(a), 0);
};

/** 時刻 t の腕の姿勢。肘の曲げが負になる分は、on では肩の回転へ振り替える */
export function armPoseAt(t: number, on: boolean): ArmPose {
  const ph = ((t / LOOP) % 1 + 1) % 1;
  const u = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
  const shoulderBase = -52 + u * 47;      // 上腕 -52°..-5°(前方へ持ち上がる)
  const wanted = 102 - u * 152;           // 肘の希望 102°..-50°(屈曲→過伸展)
  let elbow = wanted;
  let shoulder = shoulderBase;
  if (on && wanted < 0) {
    elbow = 0;                            // 限界=まっすぐで止まる
    shoulder += wanted * 0.35;            // 不足分は肩が下へ回って補う
  }
  const elbowPos = SHOULDER.clone().addScaledVector(dirOf(shoulder), UPPER);
  const hand = elbowPos.clone().addScaledVector(dirOf(shoulder + elbow), FORE);
  const ghostHand = elbowPos.clone().addScaledVector(dirOf(shoulder + wanted), FORE);
  const goal = elbowPos.clone().addScaledVector(dirOf(shoulder + wanted), FORE + 0.3);
  return {
    shoulderDeg: shoulder, elbowDeg: elbow, wantedDeg: wanted,
    foreDeg: shoulder + elbow, ghostDeg: shoulder + wanted,
    shoulder: SHOULDER.clone(), elbow: elbowPos, hand, ghostHand, goal,
  };
}

export function createJointLimits(): JointLimits {
  const group = new THREE.Group();
  const state = { elbowDeg: 0, shoulderDeg: 0 };
  const skin = new THREE.MeshStandardMaterial({ color: "#e8b48c", roughness: 0.55 });
  const cloth = new THREE.MeshStandardMaterial({ color: "#2e5a4a", roughness: 0.7 });
  const sleeve = new THREE.MeshStandardMaterial({ color: "#c7503f", roughness: 0.65 });
  const hair = new THREE.MeshStandardMaterial({ color: "#3a2e28", roughness: 0.85 });

  const torso = new Segment(0.17, cloth);
  const neck = new Segment(0.055, skin);
  const upperR = new Segment(0.088, sleeve);
  const foreR = new Segment(0.072, skin);
  const upperL = new Segment(0.055, cloth);
  const foreL = new Segment(0.046, skin);
  const thighL = new Segment(0.085, cloth);
  const shinL = new Segment(0.065, skin);
  const thighR = new Segment(0.085, cloth);
  const shinR = new Segment(0.065, skin);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 24), skin);
  head.scale.set(0.92, 1.12, 1);
  head.castShadow = true;
  // 右向きが分かる鼻と髪
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), skin);
  nose.castShadow = true;
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 32, 20), hair);
  hairCap.scale.set(0.95, 0.78, 0.98);
  hairCap.castShadow = true;
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.165, 32, 20), cloth);
  pelvis.scale.set(1.15, 0.72, 0.9);
  pelvis.castShadow = true;
  const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.098, 24, 18),
    new THREE.MeshStandardMaterial({ color: "#ffb056", roughness: 0.4 }));
  elbowBall.castShadow = true;
  const handBall = new THREE.Mesh(new THREE.SphereGeometry(0.078, 20, 14), skin);
  handBall.castShadow = true;
  const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), hair);
  shoeL.scale.set(1.5, 0.55, 0.9);
  shoeL.castShadow = true;
  const shoeR = shoeL.clone();
  group.add(torso.mesh, neck.mesh, upperR.mesh, foreR.mesh, upperL.mesh, foreL.mesh,
    thighL.mesh, shinL.mesh, thighR.mesh, shinR.mesh, head, nose, hairCap, pelvis,
    elbowBall, handBall, shoeL, shoeR);

  // 目標の玉(前方下へ下がり、肘を逆向きに折ろうとする)
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 36, 26),
    new THREE.MeshStandardMaterial({
      color: "#3fd8c7", emissive: "#3fd8c7", emissiveIntensity: 1.4, roughness: 0.3,
    }),
  );
  orb.castShadow = true;
  group.add(orb);

  const hip = V(0, 0.94, 0);
  const chest = V(0.02, 1.46, 0);
  const headP = V(0.06, 1.74, 0);

  return {
    group,
    state,
    update(t, on) {
      const pose = armPoseAt(t, on);
      state.elbowDeg = pose.elbowDeg;
      state.shoulderDeg = pose.shoulderDeg;
      orb.position.copy(pose.goal);
      const ph = ((t / LOOP) % 1 + 1) % 1;
      orb.scale.setScalar(1 + Math.sin(ph * Math.PI * 4) * 0.06);
      torso.set(hip, chest);
      neck.set(chest, headP);
      head.position.copy(headP);
      nose.position.set(headP.x + 0.13, headP.y - 0.02, 0);
      hairCap.position.set(headP.x - 0.03, headP.y + 0.07, 0);
      pelvis.position.copy(hip);
      upperR.set(pose.shoulder, pose.elbow);
      foreR.set(pose.elbow, pose.hand);
      // 反対の腕は体の向こう側で垂らしたまま(主役の腕と混ざらないように)
      upperL.set(V(0, 1.42, -0.18), V(-0.08, 1.02, -0.2));
      foreL.set(V(-0.08, 1.02, -0.2), V(0.02, 0.68, -0.2));
      elbowBall.position.copy(pose.elbow);
      handBall.position.copy(pose.hand);
      // 前後に開いた立ち姿勢(右向きの横姿勢として読める)
      thighL.set(V(0, 0.9, 0.11), V(0.1, 0.48, 0.13));
      shinL.set(V(0.1, 0.48, 0.13), V(0.16, 0.05, 0.14));
      thighR.set(V(0, 0.9, -0.11), V(-0.12, 0.48, -0.13));
      shinR.set(V(-0.12, 0.48, -0.13), V(-0.2, 0.05, -0.14));
      shoeL.position.set(0.2, 0.035, 0.14);
      shoeR.position.set(-0.16, 0.035, -0.14);
    },
  };
}

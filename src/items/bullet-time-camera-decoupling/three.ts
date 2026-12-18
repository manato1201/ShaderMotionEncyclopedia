/* バレットタイム(Three.js)
   跳躍の途中で反り返る人形と、周りに飛ぶ玉・しぶき。on では被写体の時間だけが
   止まり(姿勢も玉も空中で静止)、カメラだけが周りを巡る。off は被写体も通常の
   時間で動き、カメラは固定。カメラの周回は demo.ts が受け持つ。 */
import * as THREE from "three";

export const LOOP = 5;
const TAU = Math.PI * 2;
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** 2 点を結ぶ手足の節(円柱)。set で毎フレーム置き直す */
class Segment {
  readonly mesh: THREE.Mesh;
  private readonly up = V(0, 1, 0);
  private readonly dir = new THREE.Vector3();
  private readonly mid = new THREE.Vector3();
  constructor(r: number, mat: THREE.Material) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.88, 1, 20), mat);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }
  set(a: THREE.Vector3, b: THREE.Vector3): void {
    this.dir.subVectors(b, a);
    const len = Math.max(this.dir.length(), 1e-4);
    this.mid.addVectors(a, b).multiplyScalar(0.5);
    this.mesh.position.copy(this.mid);
    this.mesh.quaternion.setFromUnitVectors(this.up, this.dir.normalize());
    this.mesh.scale.set(1, len, 1);
  }
}

export type BulletTime = {
  group: THREE.Group;
  /** 被写体の時間倍率と、腰の高さ(HUD 用の実値) */
  state: { subjectRate: number; hipY: number };
  update(t: number, on: boolean): void;
};

export function createBulletTime(): BulletTime {
  const group = new THREE.Group();
  const state = { subjectRate: 0, hipY: 0 };
  const body = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.42 });
  const cloth = new THREE.MeshStandardMaterial({ color: "#2e4a5a", roughness: 0.7 });
  const joint = new THREE.MeshStandardMaterial({ color: "#8d939b", roughness: 0.5 });

  const torso = new Segment(0.16, cloth);
  const neck = new Segment(0.055, body);
  const upperArmL = new Segment(0.062, cloth);
  const foreArmL = new Segment(0.052, body);
  const upperArmR = new Segment(0.062, cloth);
  const foreArmR = new Segment(0.052, body);
  const thighL = new Segment(0.088, cloth);
  const shinL = new Segment(0.068, body);
  const thighR = new Segment(0.088, cloth);
  const shinR = new Segment(0.068, body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 32, 24), body);
  head.scale.set(0.92, 1.12, 1);
  head.castShadow = true;
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 20), cloth);
  pelvis.scale.set(1.15, 0.72, 0.9);
  pelvis.castShadow = true;
  const joints: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), joint);
    j.castShadow = true;
    joints.push(j);
    group.add(j);
  }
  group.add(
    torso.mesh, neck.mesh, upperArmL.mesh, foreArmL.mesh, upperArmR.mesh, foreArmR.mesh,
    thighL.mesh, shinL.mesh, thighR.mesh, shinR.mesh, head, pelvis,
  );

  // 空中に散る玉としぶき(止まった瞬間を読みやすくする)
  const balls: { mesh: THREE.Mesh; from: THREE.Vector3; vel: THREE.Vector3 }[] = [];
  const ballCols = ["#ffb056", "#ff6f61", "#3fd8c7", "#9a8cff"];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.045 + (i % 3) * 0.02, 20, 14),
      new THREE.MeshStandardMaterial({
        color: ballCols[i % 4],
        emissive: ballCols[i % 4],
        emissiveIntensity: 0.7,
        roughness: 0.35,
      }),
    );
    mesh.castShadow = true;
    group.add(mesh);
    balls.push({
      mesh,
      from: V(Math.cos(a) * 0.55, 1.15 + Math.sin(a * 2) * 0.35, Math.sin(a) * 0.55),
      vel: V(Math.cos(a) * 1.5, 0.9 + (i % 4) * 0.22, Math.sin(a) * 1.5),
    });
  }
  // 足元の跳躍台
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.95, 0.12, 48),
    new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.85 }),
  );
  pad.position.y = 0.06;
  pad.receiveShadow = true;
  pad.castShadow = true;
  group.add(pad);

  // 跳躍の 1 周期(u=0..1)。u=0.42 が反り返りの頂点
  const pose = (u: number): void => {
    const jump = Math.sin(u * Math.PI); // 0→1→0
    const hip = V(-0.25 + u * 0.5, 0.95 + jump * 0.62, 0);
    const lean = -0.55 * jump; // 後ろへ反り返る
    const chest = V(
      hip.x + Math.sin(lean) * 0.52,
      hip.y + Math.cos(lean) * 0.52,
      0,
    );
    const headP = V(chest.x + Math.sin(lean - 0.25) * 0.3, chest.y + Math.cos(lean - 0.25) * 0.3, 0);
    const shL = V(chest.x, chest.y - 0.04, 0.21);
    const shR = V(chest.x, chest.y - 0.04, -0.21);
    const swing = Math.sin(u * TAU);
    const elL = V(shL.x - 0.34 * jump - 0.08, shL.y + 0.16 * jump, shL.z + 0.24);
    const haL = V(elL.x - 0.3 * jump, elL.y + 0.22 * jump - 0.1, elL.z + 0.12);
    const elR = V(shR.x + 0.3 * jump, shR.y - 0.2 * jump, shR.z - 0.26);
    const haR = V(elR.x + 0.34 * jump, elR.y - 0.08, elR.z - 0.1);
    const hipL = V(hip.x, hip.y - 0.05, 0.11);
    const hipR = V(hip.x, hip.y - 0.05, -0.11);
    const knL = V(hipL.x + 0.34 + 0.14 * swing, hipL.y - 0.34, hipL.z + 0.05);
    const ftL = V(knL.x - 0.1, knL.y - 0.42 + 0.3 * jump, knL.z);
    const knR = V(hipR.x - 0.3 - 0.14 * swing, hipR.y - 0.3, hipR.z - 0.05);
    const ftR = V(knR.x - 0.34 * jump, knR.y - 0.36 + 0.18 * jump, knR.z);
    torso.set(hip, chest);
    neck.set(chest, headP);
    head.position.copy(headP);
    pelvis.position.copy(hip);
    upperArmL.set(shL, elL); foreArmL.set(elL, haL);
    upperArmR.set(shR, elR); foreArmR.set(elR, haR);
    thighL.set(hipL, knL); shinL.set(knL, ftL);
    thighR.set(hipR, knR); shinR.set(knR, ftR);
    const jp = [shL, shR, elL, elR, hipL, hipR, knL, knR];
    joints.forEach((j, i) => j.position.copy(jp[i]!));
    state.hipY = hip.y;
  };

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // on: 被写体時間は頂点(u=0.42)で凍結。off: ループで 2 回跳ぶ通常時間
      const u = on ? 0.42 : (ph * 2) % 1;
      state.subjectRate = on ? 0 : 2;
      pose(u);
      // 玉: 凍結時は散らばったまま静止、通常時は放物線で飛んで戻る
      const bt = on ? 0.42 : u;
      for (const b of balls) {
        const s = bt * 1.15;
        b.mesh.position.set(
          b.from.x + b.vel.x * s * 0.55,
          Math.max(0.16, b.from.y + b.vel.y * s - 1.5 * s * s),
          b.from.z + b.vel.z * s * 0.55,
        );
      }
    },
  };
}

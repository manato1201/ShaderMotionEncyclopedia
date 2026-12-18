/* 沈み込んで跳ねる腱の反跳=ジャンプ(Three.js)
   その場跳びをする人形。on では深く沈み込んで腱に力を蓄え、短い接地から
   高く跳ね上がる。off では沈み込みが浅く、蓄えた力が逃げて低くしか跳べない。
   横の目盛り柱で跳躍の高さを比べ、腰の高さを実測表示する。 */
import * as THREE from "three";

export const LOOP = 4;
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

function twoBone(
  root: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number,
  pole: THREE.Vector3, outJoint: THREE.Vector3,
): void {
  const toT = target.clone().sub(root);
  const dist = Math.min(Math.max(toT.length(), Math.abs(l1 - l2) + 1e-4), l1 + l2 - 1e-4);
  const dir = toT.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  outJoint.copy(root).addScaledVector(dir, a).addScaledVector(perp, h);
}

export type TendonRecoil = {
  group: THREE.Group;
  state: { hipY: number; phaseLabel: string };
  update(t: number, on: boolean): void;
};

export function createTendonRecoil(): TendonRecoil {
  const group = new THREE.Group();
  const state = { hipY: 0, phaseLabel: "構え" };
  const body = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.42 });
  const cloth = new THREE.MeshStandardMaterial({ color: "#b84a39", roughness: 0.7 });
  const jointMat = new THREE.MeshStandardMaterial({ color: "#8d939b", roughness: 0.5 });

  const torso = new Segment(0.19, cloth);
  const neck = new Segment(0.055, body);
  const upperL = new Segment(0.075, cloth);
  const foreL = new Segment(0.06, body);
  const upperR = new Segment(0.075, cloth);
  const foreR = new Segment(0.06, body);
  const thighL = new Segment(0.105, cloth);
  const shinL = new Segment(0.08, body);
  const thighR = new Segment(0.105, cloth);
  const shinR = new Segment(0.08, body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 24), body);
  head.scale.set(0.92, 1.12, 1);
  head.castShadow = true;
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.165, 32, 20), cloth);
  pelvis.scale.set(1.15, 0.72, 0.9);
  pelvis.castShadow = true;
  const joints: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 14), jointMat);
    j.castShadow = true;
    joints.push(j);
    group.add(j);
  }
  group.add(torso.mesh, neck.mesh, upperL.mesh, foreL.mesh, upperR.mesh, foreR.mesh,
    thighL.mesh, shinL.mesh, thighR.mesh, shinR.mesh, head, pelvis);
  // アキレス腱(ふくらはぎから踵へ。沈み込みで伸びて光る)と足
  const tendonMat = new THREE.MeshStandardMaterial({
    color: "#2a0f0c", emissive: "#ff6f61", emissiveIntensity: 1.6, roughness: 0.6,
  });
  const tendonL = new Segment(0.028, tendonMat);
  const tendonR = new Segment(0.028, tendonMat);
  group.add(tendonL.mesh, tendonR.mesh);
  const shoeMat = new THREE.MeshStandardMaterial({ color: "#e8e2d6", roughness: 0.6 });
  const footMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.12), shoeMat);
  const footMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.12), shoeMat);
  footMeshL.castShadow = footMeshR.castShadow = true;
  group.add(footMeshL, footMeshR);

  // 跳躍台と高さの目盛り柱(0.5m ごとに旗)
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.82, 0.1, 48),
    new THREE.MeshStandardMaterial({ color: "#2c4a5e", roughness: 0.8 }),
  );
  pad.position.y = 0.05;
  pad.name = "prop";
  pad.castShadow = true;
  pad.receiveShadow = true;
  group.add(pad);
  const poleMat = new THREE.MeshStandardMaterial({ color: "#3a3f47", roughness: 0.5, metalness: 0.6 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.9, 14), poleMat);
  pole.position.set(1.78, 1.45, -0.3);
  pole.name = "prop";
  pole.castShadow = true;
  group.add(pole);
  const flagCols = ["#3fd8c7", "#9a8cff", "#ffb056", "#ff6f61"];
  flagCols.forEach((hex, i) => {
    const y = 1.15 + i * 0.5;
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.16, 0.02),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7, side: THREE.DoubleSide }),
    );
    flag.position.set(1.97, y, -0.3);
    flag.name = "prop";
    flag.castShadow = true;
    group.add(flag);
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.025), poleMat);
    tick.position.set(1.7, y, -0.3);
    tick.name = "prop";
    group.add(tick);
  });
  // 腰の高さを示す横棒(人形と一緒に上下する)
  const gauge = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.03, 0.03),
    new THREE.MeshStandardMaterial({
      color: "#0c0e11", emissive: "#ffb056", emissiveIntensity: 1.7, roughness: 0.6,
    }),
  );
  gauge.name = "prop";
  group.add(gauge);

  const tmpJ = new THREE.Vector3();
  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 1 ループ = 構え→沈み込み→跳躍→着地→構え
      const crouchDepth = on ? 0.42 : 0.16;
      const jumpHeight = on ? 0.95 : 0.34;
      let hipY: number;
      let crouch: number; // 0=直立, 1=最深の沈み込み
      let air = 0;
      const smooth = (a: number, b: number, x: number): number => {
        const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return u * u * (3 - 2 * u);
      };
      if (ph < 0.3) {
        crouch = smooth(0.05, 0.3, ph);
        hipY = 1.0 - crouch * crouchDepth;
        state.phaseLabel = crouch > 0.85 ? "力を蓄える" : "沈み込み";
      } else if (ph < 0.72) {
        const u = (ph - 0.3) / 0.42;
        air = Math.sin(u * Math.PI);
        crouch = (1 - smooth(0.3, 0.42, ph)) + smooth(0.6, 0.72, ph) * 0.7;
        hipY = 1.0 - crouchDepth * (1 - smooth(0.3, 0.42, ph))
          + air * jumpHeight - smooth(0.6, 0.72, ph) * crouchDepth * 0.7;
        state.phaseLabel = u < 0.12 ? "反跳!" : air > 0.92 ? "頂点" : u < 0.5 ? "上昇" : "落下";
      } else {
        crouch = (1 - smooth(0.72, 0.95, ph)) * 0.7;
        hipY = 1.0 - crouch * crouchDepth;
        state.phaseLabel = ph < 0.8 ? "着地の吸収" : "構え";
      }
      state.hipY = hipY;
      const lean = crouch * 0.55 - air * 0.12;
      const hip = V(0, hipY, 0);
      const chest = V(Math.sin(lean) * 0.54, hipY + Math.cos(lean) * 0.54, 0);
      const headP = V(chest.x + Math.sin(lean * 0.6) * 0.3, chest.y + Math.cos(lean * 0.6) * 0.3, 0);
      const shL = V(chest.x, chest.y - 0.03, 0.2);
      const shR = V(chest.x, chest.y - 0.03, -0.2);
      // 腕: 沈み込みで後ろへ引き、跳躍で上へ振り上げる
      const armSwing = -crouch * 0.85 + air * 2.5;
      const handOf = (sh: THREE.Vector3, dz: number): THREE.Vector3 =>
        V(sh.x + Math.sin(armSwing) * 0.62, sh.y - Math.cos(armSwing) * 0.62, dz);
      const haL = handOf(shL, 0.26);
      const haR = handOf(shR, -0.26);
      twoBone(shL, haL, 0.34, 0.34, V(-1, -0.4, 0.3), tmpJ);
      const elL = tmpJ.clone();
      twoBone(shR, haR, 0.34, 0.34, V(-1, -0.4, -0.3), tmpJ);
      const elR = tmpJ.clone();
      // 脚: 接地中は足が台に付き、空中では膝を曲げて引き上げる
      const footY = 0.12 + air * 0.34;
      const footL = V(0.04, footY, 0.15);
      const footR = V(0.04, footY, -0.15);
      const hipL = V(0, hipY - 0.04, 0.11);
      const hipR = V(0, hipY - 0.04, -0.11);
      twoBone(hipL, footL, 0.47, 0.47, V(1, 0.1, 0.2), tmpJ);
      const knL = tmpJ.clone();
      twoBone(hipR, footR, 0.47, 0.47, V(1, 0.1, -0.2), tmpJ);
      const knR = tmpJ.clone();

      torso.set(hip, chest);
      neck.set(chest, headP);
      head.position.copy(headP);
      pelvis.position.copy(hip);
      upperL.set(shL, elL); foreL.set(elL, haL);
      upperR.set(shR, elR); foreR.set(elR, haR);
      thighL.set(hipL, knL); shinL.set(knL, footL);
      thighR.set(hipR, knR); shinR.set(knR, footR);
      // 腱は膝裏寄りのふくらはぎから踵へ。沈み込みが深いほど太く光る
      const calfL = knL.clone().lerp(footL, 0.45).add(V(-0.055, 0, 0));
      const calfR = knR.clone().lerp(footR, 0.45).add(V(-0.055, 0, 0));
      tendonL.set(calfL, V(footL.x - 0.07, footL.y + 0.02, footL.z));
      tendonR.set(calfR, V(footR.x - 0.07, footR.y + 0.02, footR.z));
      const tendonScale = 1 + crouch * 0.9;
      tendonL.mesh.scale.x = tendonL.mesh.scale.z = tendonScale;
      tendonR.mesh.scale.x = tendonR.mesh.scale.z = tendonScale;
      tendonMat.emissiveIntensity = 1.1 + crouch * 1.8;
      footMeshL.position.set(footL.x + 0.05, footL.y - 0.02, footL.z);
      footMeshR.position.set(footR.x + 0.05, footR.y - 0.02, footR.z);
      const jp = [elL, elR, knL, knR, shL, shR];
      joints.forEach((j, i) => j.position.copy(jp[i]!));
      gauge.position.set(0.62, hipY, -0.3);
    },
  };
}

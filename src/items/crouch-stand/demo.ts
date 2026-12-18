/* しゃがみと起き上がり。荷物の前で腰を落としてしゃがみ、また起き上がる人。
   比較の off は「膝を曲げずに体ごと縮む」動き。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { mod } from "../../kit/math";
import { LOOP, crouchPose } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";

/** 2 点の間へカプセルを張る(手足の骨) */
function limb(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3): void {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(dir.length(), 1e-4);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.scale.set(1, len, 1);
}
function capsule(r: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(r > 0.12 ? torsoGeometry(r, 1) : limbGeometry(r, 1).rotateX(Math.PI), mat);
  m.castShadow = true;
  return m;
}

const demo: Demo = {
  id: "crouch-stand",
  still: 2.8,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0.2, 0.9, 0) });
    const cloth = S.mat.ceramic("#d96f4e");
    const skin = S.mat.ceramic("#e8c39a");
    const dark = S.mat.matte("#333a42");
    // 体の部品
    const torso = capsule(0.17, cloth);
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), dark);
    hips.scale.set(1, 0.75, 1.25);
    hips.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 20), skin);
    head.scale.set(0.92, 1.12, 0.95);
    head.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), S.mat.plastic("#2e6f8e"));
    cap.castShadow = true;
    const thighL = capsule(0.085, dark), shinL = capsule(0.065, dark);
    const thighR = capsule(0.085, dark), shinR = capsule(0.065, dark);
    const upperL = capsule(0.06, cloth), foreL = capsule(0.05, skin);
    const upperR = capsule(0.06, cloth), foreR = capsule(0.05, skin);
    const footL = S.props.block(0.26, 0.07, 0.11, S.mat.plastic("#e8e4da"));
    const footR = S.props.block(0.26, 0.07, 0.11, S.mat.plastic("#e8e4da"));
    footL.position.set(0.08, 0, 0.15);
    footR.position.set(0.08, 0, -0.15);
    S.scene.add(torso, hips, head, cap, thighL, shinL, thighR, shinR, upperL, foreL, upperR, foreR, footL, footR);
    // 前の荷物(木箱)とマット
    const crate = S.props.block(0.62, 0.5, 0.62, S.mat.matte("#9a7a4e"));
    crate.position.set(0.78, 0, 0);
    const crateBand = S.props.block(0.64, 0.08, 0.64, S.mat.matte("#6e5636"));
    crateBand.position.set(0.78, 0.4, 0);
    const mat2 = S.props.block(2.4, 0.04, 1.5, S.mat.matte("#2f4f4a"));
    mat2.position.set(0.25, 0, 0);
    S.scene.add(crate, crateBand, mat2);
    const mark = S.props.mark(0.55, "amber");
    mark.position.set(0, 0.045, 0);
    S.scene.add(mark);
    S.camera.fov = 38;
    S.camera.position.set(2.9, 1.85, 4.3);
    S.target.set(0.25, 0.85, 0);
    return {
      update(t, on) {
        const p = crouchPose(t, on);
        limb(torso, p.hip, p.chest);
        hips.position.copy(p.hip);
        head.position.copy(p.head);
        cap.position.copy(p.head).y += 0.03;
        cap.rotation.z = -0.2 - p.crouch * 0.3;
        limb(thighL, new THREE.Vector3(p.hip.x, p.hip.y, 0.13), p.kneeL);
        limb(shinL, p.kneeL, p.ankleL);
        limb(thighR, new THREE.Vector3(p.hip.x, p.hip.y, -0.13), p.kneeR);
        limb(shinR, p.kneeR, p.ankleR);
        limb(upperL, p.shoulderL, p.elbowL);
        limb(foreL, p.elbowL, p.wristL);
        limb(upperR, p.shoulderR, p.elbowR);
        limb(foreR, p.elbowR, p.wristR);
      },
      hud(t, on) {
        const p = crouchPose(t, on);
        return {
          tag: on ? "膝・腰を曲げてしゃがむ" : "体ごと縮むだけ",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            `しゃがみ ${fmt.pct(p.crouch)} · 腰の高さ ${fmt.num(p.hip.y)}`,
          ],
        };
      },
      select: [torso],
    };
  },
};
export default demo;

/* セカンダリアクション。ジャンプする少女のポニーテールとマフラーが、主動作に遅れて揺れる。
   比較の off は「髪とマフラーが固く付いて動く」状態。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { mod } from "../../kit/math";
import { LOOP, SEGMENTS, secondaryState } from "./three";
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
  id: "secondary-action",
  still: 0.7,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.1, 0) });
    const cloth = S.mat.ceramic("#3f7fbf");
    const skin = S.mat.ceramic("#f2c9a4");
    const hairMat = S.mat.matte("#5a3a22");
    const scarfMat = S.mat.ceramic("#d94f4f");
    // 体
    const torso = capsule(0.16, cloth);
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 28, 20), skin);
    headMesh.scale.set(0.92, 1.1, 0.95);
    headMesh.castShadow = true;
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hairCap.castShadow = true;
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.34, 24, 1, true), S.mat.ceramic("#2e5f8f"));
    skirt.castShadow = true;
    const legL = capsule(0.065, skin), legR = capsule(0.065, skin);
    const shinL = capsule(0.05, skin), shinR = capsule(0.05, skin);
    const armL = capsule(0.05, cloth), armR = capsule(0.05, cloth);
    const foreL = capsule(0.045, skin), foreR = capsule(0.045, skin);
    S.scene.add(torso, headMesh, hairCap, skirt, legL, legR, shinL, shinR, armL, armR, foreL, foreR);
    // ポニーテールとマフラーの節
    const hairSegs = Array.from({ length: SEGMENTS }, (_, i) => {
      const m = capsule(0.055 - i * 0.007, hairMat);
      S.scene.add(m);
      return m;
    });
    const scarfSegs = Array.from({ length: SEGMENTS }, () => {
      const m = S.props.block(0.16, 0.035, 0.13, scarfMat);
      S.scene.add(m);
      return m;
    });
    const scarfWrap = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 12, 24), scarfMat);
    scarfWrap.rotation.x = Math.PI / 2;
    scarfWrap.castShadow = true;
    S.scene.add(scarfWrap);
    // 足元の台と花
    const stage = S.props.block(2.2, 0.1, 1.6, S.mat.matte("#3d4a42"));
    stage.position.set(0, 0, 0);
    S.scene.add(stage);
    for (let i = 0; i < 6; i++) {
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10),
        S.mat.glow(i % 2 ? "#ffb7d5" : "#ffe28a", 0.8));
      flower.position.set(-0.9 + i * 0.36, 0.16, 0.62);
      S.scene.add(flower);
    }
    S.camera.fov = 38;
    S.camera.position.set(2.7, 1.9, 4.2);
    S.target.set(-0.15, 1.15, 0);
    return {
      update(t, on) {
        const s = secondaryState(t, on);
        const hip = new THREE.Vector3(0, 0.95 + s.jump, 0);
        const chest = new THREE.Vector3(0.03, 1.42 + s.jump, 0);
        limb(torso, hip, chest);
        headMesh.position.copy(s.head);
        hairCap.position.copy(s.head).y += 0.025;
        skirt.position.set(0, 0.82 + s.jump, 0);
        const kneeBend = 0.16 * (1 - s.armRaise);
        const kneeL = new THREE.Vector3(0.10 + kneeBend, 0.52 + s.jump * 0.75, 0.13);
        const kneeR = new THREE.Vector3(-0.06 + kneeBend, 0.52 + s.jump * 0.75, -0.13);
        limb(legL, new THREE.Vector3(0, 0.92 + s.jump, 0.11), kneeL);
        limb(legR, new THREE.Vector3(0, 0.92 + s.jump, -0.11), kneeR);
        limb(shinL, kneeL, new THREE.Vector3(0.06, 0.12 + s.jump, 0.14));
        limb(shinR, kneeR, new THREE.Vector3(-0.10, 0.12 + s.jump, -0.14));
        const shoulderL = new THREE.Vector3(0.03, 1.44 + s.jump, 0.22);
        const shoulderR = new THREE.Vector3(0.03, 1.44 + s.jump, -0.22);
        const handL = new THREE.Vector3(0.28, 1.12 + s.jump + s.armRaise * 0.78, 0.36);
        const handR = new THREE.Vector3(0.28, 1.12 + s.jump + s.armRaise * 0.78, -0.36);
        const elbowL = shoulderL.clone().lerp(handL, 0.5).add(new THREE.Vector3(0, -0.06, 0.08));
        const elbowR = shoulderR.clone().lerp(handR, 0.5).add(new THREE.Vector3(0, -0.06, -0.08));
        limb(armL, shoulderL, elbowL);
        limb(foreL, elbowL, handL);
        limb(armR, shoulderR, elbowR);
        limb(foreR, elbowR, handR);
        scarfWrap.position.set(0, 1.47 + s.jump, 0);
        let prev = s.head.clone().add(new THREE.Vector3(-0.10, 0.10, 0));
        s.hair.forEach((p, i) => { limb(hairSegs[i]!, prev, p); prev = p; });
        s.scarf.forEach((p, i) => {
          scarfSegs[i]!.position.copy(p);
          scarfSegs[i]!.rotation.z = Math.atan2(p.y - (i ? s.scarf[i - 1]!.y : 1.46 + s.jump), 0.15) * 0.7;
        });
      },
      hud(t, on) {
        const s = secondaryState(t, on);
        return {
          tag: on ? "髪とマフラーが遅れて揺れる" : "固く付いて一緒に動く",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            `ジャンプ ${fmt.num(s.jump)} · 先端の遅れ ${fmt.deg(s.lagAngle * 180 / Math.PI)}`,
          ],
        };
      },
      select: [headMesh],
    };
  },
};
export default demo;

/* スミアフレーム。剣の振り下ろしの軌跡が扇状に残る。比較の off は「スミアなし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract } from "../../kit/math";
import { SMEAR_LOOP, createFigure, poseSwing, smearState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "smear-frame",
  still: 0.79,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 52, keyIntensity: 2.4,
      rim: 0.9, env: 0.3, fogNear: 10, fogFar: 26,
      focus: new THREE.Vector3(0, 1.2, 0),
    });

    // 道場の床と巻き藁(試し斬りの的)
    const mat = S.props.block(6.0, 0.08, 2.8, S.mat.matte("#8a7350"));
    mat.position.y = 0;
    S.scene.add(mat);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 4.5), S.mat.matte("#4d4a42"));
    wall.position.set(0, 2.25, -2.8);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const dummyPost = new THREE.Group();
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 1.15, 20), S.mat.matte("#c9b078"));
    straw.position.y = 0.95;
    straw.castShadow = true;
    const stand = S.props.block(0.5, 0.4, 0.5, S.mat.matte("#5a4632"));
    stand.position.y = 0.08;
    dummyPost.add(straw, stand);
    dummyPost.position.set(1.05, 0.08, 0);
    S.scene.add(dummyPost);

    const swordsman = createFigure();
    swordsman.group.position.set(-0.35, 0.08, 0);
    swordsman.group.rotation.y = Math.PI / 2;   // +X(的の方向)を向く
    S.scene.add(swordsman.group);

    // 剣: 右手に持たせる(肩を中心に回すグループへ入れる)
    const swordPivot = new THREE.Group();
    swordPivot.position.set(-0.35, 1.62, -0.3);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.055, 0.012), S.mat.chrome());
    blade.position.x = 0.72;
    blade.castShadow = true;
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), S.mat.metal("#c8a23c"));
    guard.rotation.z = Math.PI / 2;
    guard.position.x = 0.1;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12), S.mat.matte("#2a2d33"));
    grip.rotation.z = Math.PI / 2;
    grip.position.x = -0.02;
    swordPivot.add(blade, guard, grip);
    S.scene.add(swordPivot);

    // スミアの扇: 肩を中心とする扇形の板(角度範囲は毎フレーム作り直す)
    const smearMat = new THREE.MeshBasicMaterial({
      color: "#bfe3ff", transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const smear = new THREE.Mesh(new THREE.BufferGeometry(), smearMat);
    smear.position.copy(swordPivot.position);
    S.scene.add(smear);
    const buildFan = (fromDeg: number, toDeg: number) => {
      const seg = 24;
      const pos: number[] = [];
      const r0 = 0.25;
      const r1 = 1.42;
      for (let i = 0; i < seg; i++) {
        const a0 = THREE.MathUtils.degToRad(fromDeg + ((toDeg - fromDeg) * i) / seg);
        const a1 = THREE.MathUtils.degToRad(fromDeg + ((toDeg - fromDeg) * (i + 1)) / seg);
        const p = (a: number, r: number) => [Math.cos(a) * r, Math.sin(a) * r, 0];
        pos.push(...p(a0, r0), ...p(a0, r1), ...p(a1, r1));
        pos.push(...p(a0, r0), ...p(a1, r1), ...p(a1, r0));
      }
      smear.geometry.dispose();
      smear.geometry = new THREE.BufferGeometry();
      smear.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    };

    const shadow = studio.contactShadow(1.4, 0.45);
    shadow.position.set(0.2, 0.085, 0);

    S.camera.fov = 38;
    S.camera.position.set(0.4, 2.0, 5.8);
    S.target.set(0.25, 1.35, 0);

    return {
      update(t, on) {
        poseSwing(swordsman, t);
        const st = smearState(t, on);
        swordPivot.rotation.z = THREE.MathUtils.degToRad(st.angleDeg);
        buildFan(st.smearFromDeg, st.smearToDeg);
        smearMat.opacity = st.smearOpacity;
        smear.visible = st.smearOpacity > 0.01;
        // 的は剣が当たる頃に揺れる
        const lt = fract(t / SMEAR_LOOP) * SMEAR_LOOP;
        const hitAge = (lt % 2) - 0.88;
        dummyPost.rotation.z = hitAge > 0 && hitAge < 0.8
          ? Math.sin(hitAge * 18) * 0.05 * Math.exp(-3 * hitAge)
          : 0;
      },
      hud(t, on) {
        const st = smearState(t, on);
        return {
          tag: on ? "軌跡を扇状に塗るスミア" : "引き伸ばしのない通常の振り",
          lines: [
            `t ${fmt.sec(fract(t / SMEAR_LOOP) * SMEAR_LOOP)} / ${SMEAR_LOOP}s`,
            `blade ${fmt.num(st.angleDeg, 0)}° · angular velocity ${fmt.num(Math.abs(st.angVelDeg), 0)}°/s · smear ${fmt.pct(st.smearOpacity)}`,
          ],
        };
      },
      select: [swordsman.group],
    };
  },
};
export default demo;

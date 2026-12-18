/* ループの継ぎ目を溶かすクロスフェード。比較の off は「境目で姿勢が跳ぶ」、on は「境目で姿勢が溶け合う」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "loop-boundary-crossfade",
  still: 4.55,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    subject.group.scale.setScalar(1.12);
    subject.group.position.y = 0.09;   // ステージの天面に立つ
    S.scene.add(subject.group);
    // 踊るステージ(円形の台とスポットライトの光の柱)
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.45, 0.09, 48), S.mat.matte("#3a3f4a"),
    );
    stage.position.y = 0.045;
    stage.receiveShadow = true;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.018, 10, 64), S.mat.glow("#ffd166", 1.6),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.09;
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(1.25, 3.4, 40, 1, true),
      new THREE.MeshBasicMaterial({ color: "#ffe9b8", transparent: true, opacity: 0.07,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    beam.position.y = 1.79;
    S.scene.add(stage, rim, beam);

    S.camera.fov = 38;
    S.camera.position.set(0.55, 1.7, 3.7);
    S.target.set(0, 1.12, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;

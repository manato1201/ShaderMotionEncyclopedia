/* 関節補正ブレンドシェイプ(肘と肩の膨らみ)。比較の off は「補正が二重にかかって膨らみすぎる」、on は「干渉を抑えた自然な力こぶ」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "pose-space-corrective-blendshape",
  still: 4.2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    subject.group.scale.setScalar(1.15);
    S.scene.add(subject.group);
    // 補正が二重にかかった(off)姿勢の赤いゴースト。力こぶの輪郭差だけがはみ出す
    const ghost = createSubject();
    const ghostMat = new THREE.MeshStandardMaterial({
      color: "#ff8a70", transparent: true, opacity: 0.20, roughness: 0.8, depthWrite: false,
    });
    ghost.group.traverse((o) => {
      if (o instanceof THREE.Mesh) { o.material = ghostMat; o.castShadow = false; }
    });
    ghost.group.scale.setScalar(1.15);
    S.scene.add(ghost.group);

    S.camera.fov = 36;
    S.camera.position.set(1.2, 1.8, 2.65);
    S.target.set(0.1, 1.38, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); ghost.update(t, false); ghost.group.visible = on; },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;

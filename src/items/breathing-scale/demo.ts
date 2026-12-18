/* キャラクターの呼吸待機(胸の膨らみ)。比較の off は「体全体が一様に拡縮する」、on は「胸が膨らみ肩が上がる」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "breathing-scale",
  still: 3.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    subject.group.position.x = -0.34;
    S.scene.add(subject.group);
    // 逆位相(呼気)の半透明ゴーストを並べ、吸気で膨らんだ胸・上がった肩との差を見せる
    const ghost = createSubject();
    const ghostMat = new THREE.MeshStandardMaterial({
      color: "#f6c9a8", transparent: true, opacity: 0.34, roughness: 0.8, depthWrite: false,
    });
    ghost.group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        if (o.geometry.type === "RingGeometry") o.visible = false;
        o.material = ghostMat; o.castShadow = false; o.receiveShadow = false;
      }
    });
    ghost.group.position.x = 0.42;
    S.scene.add(ghost.group);

    S.camera.fov = 36;
    S.camera.position.set(0.55, 1.62, 2.85);
    S.target.set(0.02, 1.28, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); ghost.update(t + LOOP / 2, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;

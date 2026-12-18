/* ラグドール(関節の可動域で止まる)。比較の off は「関節が逆向きに折れる」、on は「可動域の端で止まる」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ragdoll-joint-limits",
  still: 8.0,   // 全身がマット中央で静止し、肘が可動域の端(140°)で止まった姿勢
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    subject.group.scale.setScalar(0.98);
    subject.group.position.x = -0.35;
    S.scene.add(subject.group);
    // 落下途中の残像(台とマットは除き、人物だけ半透明で重ねる)
    const ghost = createSubject();
    const ghostMat = new THREE.MeshStandardMaterial({
      color: "#ffe1a8", transparent: true, opacity: 0.15, roughness: 0.8, depthWrite: false,
    });
    ghost.group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const w = (o.geometry as THREE.BoxGeometry).parameters?.width;
        if (w !== undefined && w > 0.5) o.visible = false;  // 台・マット
        o.material = ghostMat; o.castShadow = false;
      }
    });
    ghost.group.scale.setScalar(0.98);
    ghost.group.position.x = -0.35;
    S.scene.add(ghost.group);

    // 台・段差・マット・全身が一枚に収まる引きの構図(主題を右端で切らない)
    S.camera.fov = 40;
    S.camera.position.set(-0.55, 3.1, 7.4);
    S.target.set(-0.35, 0.55, 0);
    void LOOP;
    return {
      update(t, on) {
        subject.update(t, on);
        ghost.update(t - 4.6, on);   // 落下途中の姿勢を薄く重ねる
        const lt = ((t % LOOP) + LOOP) % LOOP;
        ghost.group.visible = lt > 5.2 && lt < 9.4;
      },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;

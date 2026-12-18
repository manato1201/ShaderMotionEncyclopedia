/* 回避ローリング。弾の下をくぐって転がり、反対側で立ち上がる。比較の off は「立ったまま横滑り」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, poseAt, projectileAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "dodge-roll",
  still: 1.35,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 50, focus: new THREE.Vector3(0, 0.8, 0) });
    const lane = S.props.block(4.4, 0.07, 1.1, S.mat.matte("graphite"));
    S.scene.add(lane);
    for (const x of [-1.25, 1.25]) {
      const m = S.props.mark(0.5, "amber");
      m.position.set(x, 0.075, 0);
      S.scene.add(m);
    }
    // 敵の砲台(弾の出どころ)
    const turret = new THREE.Group();
    const tbase = S.props.block(0.5, 0.9, 0.5, S.mat.metal("graphite"));
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.6, 16), S.mat.metal("stone"));
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(-0.35, 1.32, 0);
    barrel.castShadow = true;
    turret.add(tbase, barrel);
    turret.position.set(2.55, 0, 0);
    S.scene.add(turret);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), S.mat.glow("coral", 3));
    ball.castShadow = true;
    S.scene.add(ball);
    // 主役: 回転の中心を体の中心に置く
    const pivot = new THREE.Group();
    const fig = S.props.figure("bone");
    fig.position.y = -0.85;
    pivot.add(fig);
    S.scene.add(pivot);
    S.camera.fov = 34;
    S.camera.position.set(0.3, 1.9, 5.0);
    S.target.set(0, 0.8, 0);
    return {
      update(t, on) {
        const pose = poseAt(t, on);
        const h = 0.85 - pose.tuck * 0.22;
        pivot.position.set(pose.x, h + 0.07, 0);
        pivot.rotation.z = (pose.angleDeg * Math.PI) / 180;
        fig.position.y = -h;
        fig.scale.setScalar(1 - pose.tuck * 0.16);
        const proj = projectileAt(t);
        ball.visible = proj !== null;
        if (proj) ball.position.set(proj.x, proj.y, 0);
      },
      hud(t, on) {
        const pose = poseAt(t, on);
        return {
          tag: on ? "丸まって一回転しながら移動" : "立ったまま横滑り",
          lines: [
            `x ${fmt.num(pose.x)} · 回転 ${fmt.deg(pose.angleDeg)}`,
            `丸まり ${fmt.pct(pose.tuck)} · loop ${LOOP}s`,
          ],
        };
      },
      select: [pivot],
    };
  },
};
export default demo;

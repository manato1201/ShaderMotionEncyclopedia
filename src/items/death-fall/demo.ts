/* 倒れるモーション。弾を受けて加速しながら倒れ、着地で跳ねる。比較の off は「瞬間に倒れた姿へ切替」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, poseAt, projectileAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "death-fall",
  still: 1.7,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 50, focus: new THREE.Vector3(0, 0.8, 0.3) });
    const mat = S.props.mark(0.55, "coral");
    S.scene.add(mat);
    // 足元を中心に前へ倒れる
    const pivot = new THREE.Group();
    const fig = S.props.figure("bone");
    pivot.add(fig);
    pivot.position.set(0, 0.02, -0.55);
    S.scene.add(pivot);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), S.mat.glow("coral", 3));
    S.scene.add(ball);
    // 着地の砂煙の輪
    const dustMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#c9b896"), transparent: true, opacity: 0 });
    const dust = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 48), dustMat);
    dust.rotation.x = -Math.PI / 2;
    dust.position.set(0, 0.03, 0.55);
    S.scene.add(dust);
    S.camera.fov = 34;
    S.camera.position.set(2.3, 1.9, 4.4);
    S.target.set(0, 0.75, 0.2);
    return {
      update(t, on) {
        const pose = poseAt(t, on);
        pivot.rotation.x = (pose.angleDeg * Math.PI) / 180;
        const proj = projectileAt(t);
        ball.visible = proj !== null;
        if (proj) ball.position.set(proj.x, proj.y, -0.55);
        const tt = ((t % LOOP) + LOOP) % LOOP;
        const du = (tt - 1.9) / 0.8;
        const show = on && du >= 0 && du <= 1;
        dust.visible = show;
        if (show) {
          dust.scale.setScalar(0.5 + du * 1.8);
          dustMat.opacity = 0.55 * (1 - du);
        }
      },
      hud(t, on) {
        const pose = poseAt(t, on);
        return {
          tag: on ? "加速して倒れ、着地で跳ねる" : "瞬間に倒れた姿へ切替",
          lines: [
            `倒れ角度 ${fmt.deg(pose.angleDeg)} · ${pose.state}`,
            `loop ${LOOP}s`,
          ],
        };
      },
      select: [pivot],
    };
  },
};
export default demo;

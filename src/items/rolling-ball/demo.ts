/* 転がる球: 模様つきの球をレールの上で往復させ、回転と移動の一致を見せる。
   比較の off は回転せずに滑る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { rollingAt, type RollingBall } from "./three";
import type { Demo } from "../../demos/types";

const B: RollingBall = { radius: 0.32, amp: 1.3, loop: 6 };

const demo: Demo = {
  id: "rolling-ball",
  still: 0.9,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 54, focus: new THREE.Vector3(0, 0.4, 0) });
    const rail = S.props.block(3.9, 0.16, 0.85, S.mat.matte("graphite"));
    S.scene.add(rail, S.props.mark(0.5, "teal"));
    for (let k = 0; k <= 8; k++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.85), S.mat.matte("stone"));
      tick.position.set(-1.6 + k * 0.4, 0.17, 0);
      S.scene.add(tick);
    }
    const ball = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(B.radius, 48, 32), S.mat.ceramic("bone"));
    body.castShadow = true;
    ball.add(body);
    // 回転が読める粗い模様: 太い帯と点
    const band = new THREE.Mesh(new THREE.TorusGeometry(B.radius * 0.99, 0.045, 14, 64), S.mat.ceramic("teal"));
    ball.add(band);
    for (let k = 0; k < 4; k++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 12), S.mat.ceramic("graphite"));
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      dot.position.set(Math.cos(a) * B.radius * 0.97, Math.sin(a) * B.radius * 0.97, 0.1);
      ball.add(dot);
    }
    S.scene.add(ball);

    S.camera.fov = 34;
    S.camera.position.set(0.7, 1.9, 5.2);
    S.target.set(0, 0.55, 0);
    return {
      update(t, on) {
        const s = rollingAt(t, B, on);
        ball.position.set(s.x, 0.16 + B.radius, 0);
        ball.rotation.z = s.angle;
      },
      hud(t, on) {
        const s = rollingAt(t, B, on);
        return {
          tag: on ? "滑らずに転がる" : "滑る(回転しない)",
          lines: [
            `位置 ${fmt.num(s.x)} · 速さ ${fmt.num(s.v)}`,
            on ? `回転角 ${fmt.deg((s.angle * 180) / Math.PI, 0)} = −位置 / ${B.radius}` : "回転角 0°",
          ],
        };
      },
      select: [ball],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 0.5, 0) },
    };
  },
};
export default demo;

/* 予備動作と伸縮。球がためて跳び、着地で潰れる。off はためも伸縮もなしで同じ高さへ跳ぶ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { jumpAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "stretch-anticipation",
  still: 1.5,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 52, focus: new THREE.Vector3(0, 0.8, 0) });
    S.scene.add(S.props.mark(0.62, "amber"));
    // 跳躍の高さの目安
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.025, 0.025), S.mat.glow("amber", 1.6));
    bar.position.set(0, 1.1 + 0.42, -0.55);
    S.scene.add(bar);
    const ball = new THREE.Group();
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28), S.mat.ceramic("bone"));
    sphere.castShadow = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 48), S.mat.glow("amber", 2.2));
    band.rotation.x = Math.PI / 2;
    ball.add(sphere, band);
    S.scene.add(ball);
    S.camera.fov = 36;
    S.camera.position.set(0.4, 1.8, 4.6);
    S.target.set(0, 0.85, 0);
    return {
      update(t, on) {
        const st = jumpAt(t, on);
        ball.scale.set(1 / Math.sqrt(st.scaleY), st.scaleY, 1 / Math.sqrt(st.scaleY));
        ball.position.y = st.y + 0.42 * st.scaleY;
      },
      hud(t, on) {
        const st = jumpAt(t, on);
        return {
          tag: on ? `ためて跳ぶ(${st.phase})` : "ためなしで跳ぶ",
          lines: [
            `高さ ${fmt.num(st.y)} · 縦 ${fmt.num(st.scaleY)} 倍`,
            on ? "ため 0.6s · 跳躍 1.2s · 高さ 1.1" : "縦 1.00 倍のまま",
          ],
        };
      },
      select: [ball],
      backstage: { position: new THREE.Vector3(-4.0, 3.0, 3.8), target: new THREE.Vector3(0, 0.8, 0) },
    };
  },
};
export default demo;

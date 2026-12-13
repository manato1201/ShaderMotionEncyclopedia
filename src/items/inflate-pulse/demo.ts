/* 拍動する膨らみ。台座の上の球が法線方向へ押し出されて脈打つ。比較の off は静止。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createInflatePulseMaterial, pulseAmount } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "inflate-pulse",
  still: 0.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "coral");
    S.scene.add(ped, S.props.mark(1.25, "coral"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createInflatePulseMaterial());
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 96, 64), mat);
    ball.position.y = top + 0.72;
    S.scene.add(ball);
    const shadow = studio.contactShadow(0.7, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.1, 3.6);
    S.target.set(0, top + 0.62, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        ball.rotation.y = (t / 6) * TAU * 0.25;
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.6 - 0.15 * (on ? pulseAmount(t) : 0);
      },
      hud(t, on) {
        return {
          tag: on ? "法線方向へ押し出して脈打つ" : "静止",
          lines: [
            `pulse ${fmt.num(on ? pulseAmount(t) : 0)}`,
            `amp ${fmt.num(u.uAmp!.value, 3)} · 周期 2.0s`,
          ],
        };
      },
      select: [ball],
      uniforms: [
        { key: "uAmp", label: "膨らみの大きさ", min: 0, max: 0.25, step: 0.005, value: 0.09, digits: 3, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

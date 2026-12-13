/* ひび割れの模様。台座の上の球に、セルの境目の線がひびとして走る。比較の off は「一様な面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createWorleyCracksMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "worley-cracks",
  still: 3,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.25, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createWorleyCracksMaterial());
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 160, 120), mat);
    ball.position.y = top + 0.8;
    ball.castShadow = true;
    S.scene.add(ball);
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.62, 0);
    const basePos = S.camera.position.clone();
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * TAU;
        ball.rotation.y = Math.sin(a) * 0.35;  // ループの頭と尻で一致させる
        const sway = Math.sin(a) * 0.08;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(_t, on) {
        return {
          tag: on ? "セルの境目に線が走る" : "一様な面",
          lines: [
            on ? `scale ${fmt.num(u.uCellScale!.value, 1)} · width ${fmt.num(u.uCrackWidth!.value, 3)}` : "F2 − F1 を使わない",
          ],
        };
      },
      select: [ball],
      uniforms: [
        { key: "uCellScale", label: "セルの細かさ", min: 1, max: 8, step: 0.1, value: 3, digits: 1, apply: (v) => (u.uCellScale!.value = v) },
        { key: "uCrackWidth", label: "ひびの幅", min: 0.01, max: 0.3, step: 0.005, value: 0.08, digits: 3, apply: (v) => (u.uCrackWidth!.value = v) },
      ],
    };
  },
};
export default demo;

/* 風の筋(障害物を避けて流れる)。比較の off は「障害物を突き抜ける直線」、on は「障害物を避けて曲がる筋」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWindStreaksMaterial, createWindStreaksMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 500;

const demo: Demo = {
  id: "wind-streaks",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 32), S.mat.ceramic("bone"));
    ball.position.set(0, 1.45, 0);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.85, 16), S.mat.metal("graphite"));
    stand.position.set(0, 0.42, 0);
    ball.castShadow = stand.castShadow = true;
    S.scene.add(ball, stand, S.props.mark(1.2, "teal"));
    const mat = studio.bind(S.track(createWindStreaksMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createWindStreaksMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.4, 2.3, 5.2);
    S.target.set(0, 1.4, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "障害物を避けて曲がる筋" : "障害物を突き抜ける直線",
          lines: [
            `押しのけ倍率 ${fmt.num(u.uDeflect!.value)} · 筋 ${fmt.num(u.uSegLen!.value)}m · 500 本`,
            on ? `push = exp(−(x/0.9)²)·max(0.75−r,0)·${fmt.num(1.2 * u.uDeflect!.value)}` : "push 0 · 直進",
          ],
        };
      },
      uniforms: [
        { key: "uDeflect", label: "押しのけの強さの倍率", min: 0.0, max: 1.6, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uDeflect!.value = v) },
        { key: "uSegLen", label: "筋の長さ(m)", min: 0.15, max: 0.55, step: 0.01, value: 0.34, unit: "m", digits: 2, apply: (v) => (u.uSegLen!.value = v) },
      ],
    };
  },
};
export default demo;

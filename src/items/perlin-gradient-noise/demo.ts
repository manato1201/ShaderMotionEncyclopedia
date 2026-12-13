/* パーリンノイズ(勾配の補間)。模様は物体の座標で取り、位相で漂わせてループを閉じる。
   比較の off は「値ノイズ」、on は「勾配ノイズ(パーリン)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPerlinGradientNoiseMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "perlin-gradient-noise",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.7, 0) });
    const mat = studio.bind(S.track(createPerlinGradientNoiseMaterial({ a: "#2a2d33", b: "#e4dfd6", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.15, 160, 32, 2, 3), mat);
    knot.position.set(-0.35, 0.72, 0);
    knot.castShadow = true;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 96, 72), mat);
    ball.position.set(0.9, 0.42, 0.25);
    ball.castShadow = true;
    S.scene.add(knot, ball);

    S.camera.fov = 30;
    S.camera.position.set(0.45, 1.55, 4.4);
    S.target.set(0.1, 0.62, 0);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        knot.rotation.set(Math.sin(a) * 0.5, a, 0);
        ball.rotation.y = a;
      },
      hud(t, on) {
        return {
          tag: on ? "勾配ノイズ(パーリン)" : "値ノイズ",
          lines: [
            `scale ${fmt.num(u.uScale!.value, 1)} · phase ${fmt.deg((((t / LOOP) * 360) % 360 + 360) % 360)}`,
          ],
        };
      },
      select: [knot],
      uniforms: [
        { key: "uScale", label: "模様の細かさ", min: 0.88, max: 5.5, step: 0.1, value: 2.2, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;

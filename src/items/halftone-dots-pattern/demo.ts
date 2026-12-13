/* ハーフトーン(点の大きさで濃淡)。模様は物体の座標で取り、位相で漂わせてループを閉じる。
   比較の off は「連続した濃淡」、on は「点の大きさで表す」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createHalftoneDotsPatternMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "halftone-dots-pattern",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.7, 0) });
    const mat = studio.bind(S.track(createHalftoneDotsPatternMaterial({ a: "#2a2d33", b: "#e4dfd6", accent: "#ff6f61" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const box = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.15, 1.15, 6, 0.06), mat);
    box.position.set(-0.35, 0.62, 0);
    box.castShadow = box.receiveShadow = true;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 96, 72), mat);
    ball.position.set(0.95, 0.42, 0.3);
    ball.castShadow = true;
    S.scene.add(box, ball);

    S.camera.fov = 30;
    S.camera.position.set(0.45, 1.55, 4.4);
    S.target.set(0.1, 0.62, 0);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        box.rotation.y = 0.35 + Math.sin(a) * 0.45;
        ball.rotation.y = a;
      },
      hud(t, on) {
        return {
          tag: on ? "点の大きさで表す" : "連続した濃淡",
          lines: [
            `scale ${fmt.num(u.uScale!.value, 1)} · phase ${fmt.deg((((t / LOOP) * 360) % 360 + 360) % 360)}`,
          ],
        };
      },
      select: [box],
      uniforms: [
        { key: "uScale", label: "模様の細かさ", min: 1.68, max: 10.5, step: 0.1, value: 4.2, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;

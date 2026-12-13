/* 迷彩模様(ノイズを段に切る)。模様は物体の座標で取り、位相で漂わせてループを閉じる。
   比較の off は「切らない濃淡」、on は「4 段に切る」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createCamoPatternMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "camo-pattern",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.7, 0) });
    const mat = studio.bind(S.track(createCamoPatternMaterial({ a: "#2a2d33", b: "#e4dfd6", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ped = S.props.pedestal(0.55, 0.45, "teal");
    const top = ped.userData.top as number;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 96, 72), mat);
    ball.position.set(-0.45, top + 0.5, 0);
    ball.castShadow = true;
    ped.position.x = -0.45;
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.72, 0.72, 6, 0.08), mat);
    box.position.set(0.85, 0.36, 0.25);
    box.castShadow = box.receiveShadow = true;
    S.scene.add(ped, ball, box);

    S.camera.fov = 30;
    S.camera.position.set(0.45, 1.55, 4.4);
    S.target.set(0.1, 0.62, 0);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        ball.rotation.y = a;
        box.rotation.y = 0.5 - a;
      },
      hud(t, on) {
        return {
          tag: on ? "4 段に切る" : "切らない濃淡",
          lines: [
            `scale ${fmt.num(u.uScale!.value, 1)} · phase ${fmt.deg((((t / LOOP) * 360) % 360 + 360) % 360)}`,
          ],
        };
      },
      select: [ball],
      uniforms: [
        { key: "uScale", label: "模様の細かさ", min: 0.84, max: 5.25, step: 0.1, value: 2.1, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;

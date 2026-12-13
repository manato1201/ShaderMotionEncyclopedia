/* 水底の光の網(コースティクス)。水底の板に GLSL を貼り、石を置く。
   比較の off は「一様な明るさ」、on は「波で屈折した光の網」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWaterCausticsMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "water-caustics",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.2, 0) });

    const mat = studio.bind(S.track(createWaterCausticsMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), mat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.02;
    S.scene.add(floor);

    // 石: 網の上に置いて、底の模様との対比を見せる
    const stonePos: [number, number, number][] = [[-1.1, 0.32, -0.6], [0.9, 0.24, 0.5], [0.1, 0.18, -1.2]];
    stonePos.forEach(([x, r, z], i) => {
      const stone = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r, 1),
        S.mat.ceramic(i === 1 ? "amber" : "stone"),
      );
      stone.position.set(x, r * 0.7, z);
      stone.castShadow = true;
      S.scene.add(stone);
    });

    S.camera.fov = 34;
    S.camera.position.set(0, 3.4, 3.8);
    S.target.set(0, 0, -0.2);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "波で屈折した光の網" : "一様な明るさ",
          lines: [`scale ${fmt.num(u.uScale!.value, 0)} · gain ${fmt.num(u.uGain!.value)}`],
        };
      },
      select: [floor],
      uniforms: [
        { key: "uScale", label: "網の細かさ", min: 2, max: 14, step: 0.5, value: 11, digits: 1, apply: (v) => (u.uScale!.value = v) },
        { key: "uGain", label: "筋の明るさ", min: 0, max: 1.5, step: 0.05, value: 0.32, digits: 2, apply: (v) => (u.uGain!.value = v) },
      ],
    };
  },
};
export default demo;

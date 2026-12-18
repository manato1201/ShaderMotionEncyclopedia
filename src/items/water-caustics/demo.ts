/* 水底の光の網(コースティクス)。水底の板に GLSL を貼り、石を置く。
   比較の off は「一様な明るさ」、on は「波で屈折した光の網」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWaterCausticsMaterial } from "./three";
import { rockGeometry } from "../../kit/nature";
import { hash1 } from "../../kit/math";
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

    // 底の岩と小石、ヒトデ
    const stoneMat = S.mat.matte("#6f7a70"), pebbleMat = S.mat.matte("#a9a08a");
    for (const [x, r, z, seed] of [[-1.15, 0.36, -0.6, 3], [-0.75, 0.18, -0.35, 8], [1.0, 0.27, 0.55, 5], [0.15, 0.2, -1.2, 9]] as const) {
      const stone = new THREE.Mesh(rockGeometry(seed, 2), stoneMat);
      stone.scale.set(r, r * 0.75, r);
      stone.position.set(x, r * 0.35, z);
      stone.rotation.y = seed;
      stone.castShadow = true;
      S.scene.add(stone);
    }
    for (let i = 0; i < 90; i++) {
      const pebble = new THREE.Mesh(rockGeometry(i % 4 + 1, 0), pebbleMat);
      pebble.scale.setScalar(0.018 + hash1(i, 3) * 0.04);
      pebble.position.set((hash1(i, 5) - 0.5) * 4.1, 0.035, (hash1(i, 7) - 0.5) * 4.1);
      S.scene.add(pebble);
    }
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.11 : 0.3;
      if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const star = new THREE.Mesh(
      new THREE.ExtrudeGeometry(starShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4 }),
      S.mat.matte("#d9713c"),
    );
    star.rotation.x = -Math.PI / 2;
    star.position.set(0.55, 0.06, -0.35);
    star.castShadow = true;
    S.scene.add(star);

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
        { key: "uScale", label: "網の細かさ", min: 2, max: 14, step: 0.5, value: 7, digits: 1, apply: (v) => (u.uScale!.value = v) },
        { key: "uGain", label: "筋の明るさ", min: 0, max: 1.5, step: 0.05, value: 0.2, digits: 2, apply: (v) => (u.uGain!.value = v) },
      ],
    };
  },
};
export default demo;

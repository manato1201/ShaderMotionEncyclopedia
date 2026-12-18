/* 炎のゆらぎ。縦の板に GLSL を貼り、薪の上に立てる。
   比較の off は「静止した形」、on は「上へ昇りながら揺れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createFireFlickerMaterial } from "./three";
import { log, stoneRing } from "../../kit/dressing";
import { createSprites } from "../../kit/sprites";
import { hash1, mod } from "../../kit/math";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "fire-flicker",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.8, 0) });
    const ped = S.props.pedestal(0.85, 0.4, "amber");
    S.scene.add(ped);
    const top = ped.userData.top as number;

    // 組んだ薪と囲みの石、舞い上がる火の粉
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5;
      const wood = log(0.72, 0.07, i + 1);
      wood.position.set(Math.cos(a) * 0.16, top + 0.17, Math.sin(a) * 0.16);
      wood.rotation.set(0, -a, 0.45);
      S.scene.add(wood);
    }
    const stones = stoneRing(0.62, 13);
    stones.position.y = top;
    S.scene.add(stones);
    const sparks = createSprites(40, "glow", { additive: true });
    S.track(sparks);
    S.scene.add(sparks);
    const spark = new THREE.Color("#ff9430").multiplyScalar(2);
    const at = new THREE.Vector3();

    const mat = studio.bind(S.track(createFireFlickerMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.5), mat);
    flame.position.y = top + 0.9;
    S.scene.add(flame);
    const flame2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.5), mat);
    flame2.rotation.y = Math.PI / 2;
    flame2.position.copy(flame.position);
    S.scene.add(flame2);

    S.camera.fov = 32;
    S.camera.position.set(1.6, 1.7, 3.6);
    S.target.set(0, top + 0.7, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        for (let i = 0; i < 40; i++) {
          const age = mod((t / 6) * (3 + (i % 3)) + hash1(i, 3), 1);
          const sway = Math.sin(age * 9 + i) * 0.14 * age;
          at.set((hash1(i, 5) - 0.5) * 0.5 + sway, top + 0.3 + age * 1.7, (hash1(i, 7) - 0.5) * 0.4);
          sparks.put(i, at, 0.022 * (1 - age * 0.6), spark, on ? (1 - age) * Math.min(1, age * 8) : 0);
        }
        sparks.done();
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "上へ昇りながら揺れる" : "静止した形",
          lines: [`rise ${fmt.num(u.uRise!.value, 1)} · sway ${fmt.num(u.uSway!.value)}`],
        };
      },
      select: [ped],
      uniforms: [
        { key: "uRise", label: "昇る速さ", min: 0.2, max: 4, step: 0.1, value: 1.6, digits: 1, apply: (v) => (u.uRise!.value = v) },
        { key: "uSway", label: "横揺れ", min: 0, max: 0.8, step: 0.05, value: 0.35, digits: 2, apply: (v) => (u.uSway!.value = v) },
      ],
    };
  },
};
export default demo;

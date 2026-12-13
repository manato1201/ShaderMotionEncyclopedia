/* 炎のゆらぎ。縦の板に GLSL を貼り、薪の上に立てる。
   比較の off は「静止した形」、on は「上へ昇りながら揺れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createFireFlickerMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "fire-flicker",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.8, 0) });
    const ped = S.props.pedestal(0.85, 0.4, "amber");
    S.scene.add(ped);
    const top = ped.userData.top as number;

    // 薪: 交差させた円柱 3 本
    for (let i = 0; i < 3; i++) {
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.85, 20),
        S.mat.matte("graphite"),
      );
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i / 3) * Math.PI;
      log.position.y = top + 0.07;
      log.castShadow = true;
      S.scene.add(log);
    }

    const mat = studio.bind(S.track(createFireFlickerMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.5), mat);
    flame.position.y = top + 0.82;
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

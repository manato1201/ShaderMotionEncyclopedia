/* 水面の波紋(広がって消える輪)。比較の off は「平らな水面」、on は「広がる波紋の輪」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWaterRippleRingsMaterial, createWaterRippleRingsMesh } from "./three";
import { basin } from "../../kit/dressing";
import { rockGeometry } from "../../kit/nature";
import { hash1 } from "../../kit/math";
import type { Demo } from "../../demos/types";


const demo: Demo = {
  id: "water-ripple-rings",
  still: 1.8,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const bowl = basin(1.84, 0.6, false);
    S.scene.add(bowl);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const pebble = new THREE.Mesh(rockGeometry(i % 4 + 1, 1), S.mat.matte(i % 3 ? "#6d6a63" : "#8a8275"));
      const s = 0.08 + hash1(i, 4) * 0.1;
      pebble.scale.setScalar(s);
      pebble.position.set(Math.cos(a) * (2.25 + hash1(i, 5) * 0.3), s * 0.4, Math.sin(a) * (2.25 + hash1(i, 5) * 0.3));
      pebble.castShadow = true;
      S.scene.add(pebble);
    }
    const mat = studio.bind(S.track(createWaterRippleRingsMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createWaterRippleRingsMesh(mat));
    S.scene.add(main);

    S.camera.fov = 32;
    S.camera.position.set(2.2, 3.0, 4.2);
    S.target.set(0, 0.6, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "広がる波紋の輪" : "平らな水面",
          lines: [
            on ? `輪の幅 ${fmt.num(u.uRingWidth!.value, 3)}m · 高さ ${fmt.num(u.uAmp!.value, 3)}m · 3 か所` : "輪の幅 — · 高さ 0.000m · 3 か所",
            on ? "r = 1.5·fract(t/3 + i/3) · 強さ (1−位相)" : "波紋なし · 平らな水面",
          ],
        };
      },
      uniforms: [
        { key: "uRingWidth", label: "輪の幅(m)", min: 0.02, max: 0.09, step: 0.005, value: 0.045, unit: "m", digits: 3, apply: (v) => (u.uRingWidth!.value = v) },
        { key: "uAmp", label: "波の高さと明るさ(m)", min: 0.0, max: 0.05, step: 0.002, value: 0.02, unit: "m", digits: 3, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

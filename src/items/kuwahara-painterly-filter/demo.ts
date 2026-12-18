/* 絵画調フィルタ(桑原)。額に入った風景画が、輪郭を残したまま平らな色面に
   分かれて油絵のようになる(on)。off は細部まで描き込んだ元の絵。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createKuwaharaPainterlyFilterMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const RADIUS = 0.015;

const demo: Demo = {
  id: "kuwahara-painterly-filter",
  still: 1.2,
  setup(S) {
    S.studio({ floor: "none", env: 0.25, keyAzimuth: -30, keyElevation: 46, focus: new THREE.Vector3(0, 1.6, 0) });
    const material = S.track(createKuwaharaPainterlyFilterMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.875), material);
    plate.position.set(0, 1.6, 0);
    S.scene.add(plate);
    const frame = S.mat.metal("#b08a3e");
    for (const [x, y, w, h] of [[0, 3.1, 4.8, 0.12], [0, 0.1, 4.8, 0.12], [-2.35, 1.6, 0.12, 3.12], [2.35, 1.6, 0.12, 3.12]] as const) {
      const bar = S.props.block(w, h, 0.1, frame);
      bar.position.set(x, y - h / 2, 0);
      S.scene.add(bar);
    }
    S.camera.fov = 36;
    S.camera.position.set(0, 1.6, 5.3);
    S.target.set(0, 1.6, 0);
    const u = material.uniforms as Record<string, THREE.IUniform<number>>;
    let radius = RADIUS;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        u.uRadius!.value = radius;
      },
      hud(t, on) {
        return {
          tag: on ? "平らな色面と残る輪郭(油絵調)" : "細部まで描き込んだ風景",
          lines: [
            on ? `扇 8 方向 · 半径 ${fmt.num(radius, 3)}` : "フィルタなし",
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uRadius", label: "フィルタの半径", min: 0.004, max: 0.024, step: 0.001, value: RADIUS, digits: 3, apply: (v) => (radius = v) },
      ],
    };
  },
};
export default demo;

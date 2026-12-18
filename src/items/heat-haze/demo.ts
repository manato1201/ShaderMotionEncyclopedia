/* 熱波のゆらぎ。夏の景色の板の地平線だけが揺れる。比較の off は「揺れない景色」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { HEAT_LOOP, createHeatHazeMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "heat-haze",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: 30, keyElevation: 60, focus: new THREE.Vector3(0, 1.2, -1) });
    const mat = studio.bind(createHeatHazeMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), mat);
    plate.position.set(0, 1.25, -1.6);
    S.scene.add(plate);
    // 手前の路面と路肩のポール(揺れない前景で対比を作る)
    const road = S.props.block(5.2, 0.06, 3.4, S.mat.matte("#33363c"));
    road.position.set(0, 0, 0.5);
    S.scene.add(road);
    // 路面の中央線(手前は揺れず、奥の景色だけが波打つ対比)
    for (let i = 0; i < 4; i++) {
      const dash = S.props.block(0.09, 0.012, 0.42, S.mat.matte("#e8e2cc"));
      dash.position.set(0, 0.06, 1.55 - i * 0.78);
      S.scene.add(dash);
    }
    for (const x of [-1.7, 1.7]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 12), S.mat.metal("stone"));
      pole.position.set(x, 0.45, 0.2);
      pole.castShadow = true;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), S.mat.glow("coral", 1.6));
      cap.position.set(x, 0.9, 0.2);
      S.scene.add(pole, cap);
    }
    S.camera.fov = 36;
    S.camera.position.set(0.18, 0.82, 2.05);
    S.target.set(0, 1.12, -1.6);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "地平線がゆらゆら揺れる" : "揺れない景色",
          lines: [
            `t ${fmt.sec(((t % HEAT_LOOP) + HEAT_LOOP) % HEAT_LOOP)} / ${HEAT_LOOP}s`,
            on ? `strength ${fmt.num(u.uStrength!.value, 3)} · 上昇 3 cycles/loop` : "strength 0",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uStrength", label: "ゆらぎの強さ", min: 0, max: 0.04, step: 0.002, value: 0.03, digits: 3, apply: (v) => (u.uStrength!.value = v) },
      ],
    };
  },
};
export default demo;

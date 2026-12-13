/* 渦のねじり。頂点シェーダーの deform で形を変える。
   比較の off は「板全体が回るだけ」、on は「中心ほど大きくねじれる渦」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createVortexTwirlMaterial, vortex_twirlGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "vortex-twirl",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 0.55, 0) });
    const sh = studio.contactShadow(1.45, 0.6);
    sh.position.set(0, 0.003, 0);
    S.scene.add(S.props.mark(1.6, "violet"));

    const mat = studio.bind(S.track(createVortexTwirlMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(vortex_twirlGeometry(), mat);
    mesh.position.set(0, 0.62, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.6, 4.2);
    S.target.set(0, 0.55, 0);

    const amountAt = (t: number) => Math.sin((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "中心ほど大きくねじれる渦" : "板全体が回るだけ",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "angle = strength · a · exp(−1.1r) · 6s / 1 周" : "angle = 0.6 · sin(2πt/6) · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "ねじりの強さ", min: 0.0, max: 2.4, step: 0.005,
          value: 1.6, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

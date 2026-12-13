/* ノイズ変位。頂点シェーダーの deform で形を変える。
   比較の off は「凹凸なしの球」、on は「波の重ね合わせで凹凸が流れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createNoiseDisplacementMaterial, noise_displacementGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "noise-displacement",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.25, 0) });
    const ped = S.props.pedestal(1.05, 0.3, "violet");
    S.scene.add(ped, S.props.mark(1.5, "violet"));

    const mat = studio.bind(S.track(createNoiseDisplacementMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(noise_displacementGeometry(), mat);
    mesh.position.set(0, 1.32, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.4, 1.9, 4.6);
    S.target.set(0, 1.25, 0);

    const amountAt = (t: number) => ((t / LOOP) % 1 + 1) % 1;
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "波の重ね合わせで凹凸が流れる" : "凹凸なしの球",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "disp = n(p, phase) · strength · 8s / 1 周" : "disp = 0 · 8s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "変位の強さ", min: 0.0, max: 0.3, step: 0.005,
          value: 0.16, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

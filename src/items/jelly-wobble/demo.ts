/* ゼリーの揺れ。頂点シェーダーの deform で形を変える。
   比較の off は「形はそのまま上下に弾む」、on は「潰れて膨らむ震え」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createJellyWobbleMaterial, jelly_wobbleGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "jelly-wobble",
  still: 0.75,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 0.9, 0) });
    S.scene.add(S.props.mark(1.15, "amber"));

    const mat = studio.bind(S.track(createJellyWobbleMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(jelly_wobbleGeometry(), mat);
    mesh.position.set(0, 0.92, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.4, 1.8, 4.6);
    S.target.set(0, 0.9, 0);

    const amountAt = (t: number) => Math.sin((t / LOOP) * TAU * 2);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "潰れて膨らむ震え" : "形はそのまま上下に弾む",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "sy = 1 − strength · sin(4πt/6) · 6s / 1 周" : "y += 0.18 · |sin(4πt/6)| · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "潰れる強さ", min: 0.0, max: 0.45, step: 0.005,
          value: 0.32, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

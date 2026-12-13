/* ブレンドシェイプのしわ。頂点シェーダーの deform で形を変える。
   比較の off は「重み 0 の滑らかな顔」、on は「重みで額のしわが深くなる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBlendshapeWrinkleMaterial, blendshape_wrinkleGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "blendshape-wrinkle",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const ped = S.props.pedestal(1.05, 0.3, "coral");
    S.scene.add(ped, S.props.mark(1.5, "coral"));
    for (const x of [-0.28, 0.28]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), S.mat.matte("ink"));
      eye.position.set(x, 1.34, 0.78);
      S.scene.add(eye);
    }

    const mat = studio.bind(S.track(createBlendshapeWrinkleMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(blendshape_wrinkleGeometry(), mat);
    mesh.position.set(0, 1.32, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(1.6, 1.8, 4.4);
    S.target.set(0, 1.3, 0);

    const amountAt = (t: number) => 0.5 - 0.5 * Math.cos((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "重みで額のしわが深くなる" : "重み 0 の滑らかな顔",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 3)}`,
            on ? "wrinkle = strength · weight a · 6s / 1 周" : "wrinkle = 0 · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "溝の深さ", min: 0.0, max: 0.16, step: 0.005,
          value: 0.09, digits: 3,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

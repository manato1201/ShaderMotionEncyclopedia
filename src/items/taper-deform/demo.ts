/* 先細りの変形。頂点シェーダーの deform で形を変える。
   比較の off は「断面を一様に細くする」、on は「頂上ほど細くすぼめる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createTaperDeformMaterial, taper_deformGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "taper-deform",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const ped = S.props.pedestal(1.05, 0.3, "teal");
    S.scene.add(ped, S.props.mark(1.5, "teal"));

    const mat = studio.bind(S.track(createTaperDeformMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(taper_deformGeometry(), mat);
    mesh.position.set(0, 0.42, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.2, 2.0, 5.2);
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
          tag: on ? "頂上ほど細くすぼめる" : "断面を一様に細くする",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "scale = 1 − strength · a · y/2.2 · 6s / 1 周" : "scale = 1 − 0.32a · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "すぼめる強さ", min: 0.0, max: 0.85, step: 0.005,
          value: 0.65, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

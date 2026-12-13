/* 呼吸の拡縮。頂点シェーダーの deform で形を変える。
   比較の off は「全体を一様に拡縮」、on は「横だけ膨らむ呼吸」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBreathingScaleMaterial, breathing_scaleGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "breathing-scale",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.25, 0) });
    const ped = S.props.pedestal(1.05, 0.3, "coral");
    S.scene.add(ped, S.props.mark(1.5, "coral"));

    const mat = studio.bind(S.track(createBreathingScaleMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(breathing_scaleGeometry(), mat);
    mesh.position.set(0, 1.32, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.4, 1.9, 4.6);
    S.target.set(0, 1.25, 0);

    const amountAt = (t: number) => 0.5 - 0.5 * Math.cos((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "横だけ膨らむ呼吸" : "全体を一様に拡縮",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "sx = 1 + strength · a · sy = 1 + 0.03a · 6s / 1 周" : "sx = sy = 1 + 0.065a · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "横の膨らみ", min: 0.0, max: 0.18, step: 0.005,
          value: 0.1, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

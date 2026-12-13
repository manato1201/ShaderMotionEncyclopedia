/* 伸びの残像(スミア)。頂点シェーダーの deform で形を変える。
   比較の off は「伸びずに左右へ移動」、on は「進行方向へ伸びて後ろが細る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createStretchSmearMaterial, stretch_smearGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 4;

const demo: Demo = {
  id: "stretch-smear",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(1.05, 0.3, "violet");
    S.scene.add(ped, S.props.mark(1.5, "violet"));
    for (const dy of [-0.28, 0, 0.28]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.025, 0.025), S.mat.glow("violet", 1.8));
      line.position.set(-1.55, 1.25 + dy, 0);
      S.scene.add(line);
    }

    const mat = studio.bind(S.track(createStretchSmearMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(stretch_smearGeometry(), mat);
    mesh.position.set(0, 1.25, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.2, 1.9, 5.0);
    S.target.set(0, 1.2, 0);

    const amountAt = (t: number) => 0.5 - 0.5 * Math.cos((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "進行方向へ伸びて後ろが細る" : "伸びずに左右へ移動",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "sx = 1 + strength · a · 4s / 1 周" : "x += (a − 0.5) · 1.1 · 4s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "伸びの強さ", min: 0.0, max: 1.3, step: 0.005,
          value: 0.9, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

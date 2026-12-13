/* 風船のつまみ。頂点シェーダーの deform で形を変える。
   比較の off は「全体が一様に縮む」、on は「下側が一点へつままれる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBalloonPinchMaterial, balloon_pinchGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "balloon-pinch",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const ped = S.props.pedestal(1.05, 0.3, "coral");
    S.scene.add(ped, S.props.mark(1.5, "coral"));

    const mat = studio.bind(S.track(createBalloonPinchMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(balloon_pinchGeometry(), mat);
    mesh.position.set(0, 1.38, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.4, 1.9, 4.6);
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
          tag: on ? "下側が一点へつままれる" : "全体が一様に縮む",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "pinch = 1 − strength · a · w² · 6s / 1 周" : "scale = 1 − 0.15a · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "つまむ強さ", min: 0.0, max: 0.9, step: 0.005,
          value: 0.78, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

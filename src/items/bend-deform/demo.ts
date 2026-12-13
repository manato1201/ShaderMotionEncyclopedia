/* 曲げの変形。頂点シェーダーの deform で形を変える。
   比較の off は「塔全体を傾けるだけ」、on は「高さに比例して円弧に曲がる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBendDeformMaterial, bend_deformGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "bend-deform",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const ped = S.props.pedestal(1.05, 0.3, "amber");
    S.scene.add(ped, S.props.mark(1.5, "amber"));

    const mat = studio.bind(S.track(createBendDeformMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(bend_deformGeometry(), mat);
    mesh.position.set(0, 0.42, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.2, 2.0, 5.2);
    S.target.set(0, 1.3, 0);

    const amountAt = (t: number) => Math.sin((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "高さに比例して円弧に曲がる" : "塔全体を傾けるだけ",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "k = strength · sin(2πt/6) · 6s / 1 周" : "tilt = 0.35 · sin(2πt/6) rad · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "曲率 k", min: 0.0, max: 0.6, step: 0.005,
          value: 0.42, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

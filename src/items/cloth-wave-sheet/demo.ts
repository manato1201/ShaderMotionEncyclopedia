/* 布の波打つシート。頂点シェーダーの deform で形を変える。
   比較の off は「板のまま前後に揺れる」、on は「裾ほど大きく波打つ布」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createClothWaveSheetMaterial, cloth_wave_sheetGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 5;

const demo: Demo = {
  id: "cloth-wave-sheet",
  still: 1.25,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.4, 0) });
    S.scene.add(S.props.gantry(2.8, 2.35, "violet"));

    const mat = studio.bind(S.track(createClothWaveSheetMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(cloth_wave_sheetGeometry(), mat);
    mesh.position.set(0, 1.45, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.0, 4.4);
    S.target.set(0, 1.4, 0);

    const amountAt = (t: number) => ((t / LOOP) % 1 + 1) % 1;
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "裾ほど大きく波打つ布" : "板のまま前後に揺れる",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "z = sin(3.2x − 4πt/5 + 1.8y) · strength · w + 細波 · 5s / 1 周" : "z = 0.08 · sin(2πt/5) · 5s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "波の振幅", min: 0.0, max: 0.35, step: 0.005,
          value: 0.22, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

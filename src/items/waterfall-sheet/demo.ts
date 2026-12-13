/* 滝のシート(流れる縦の筋の幕)。比較の off は「止まった半透明の幕」、on は「筋が下へ流れる幕」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWaterfallSheetMaterial, createWaterfallSheetMesh } from "./three";
import type { Demo } from "../../demos/types";


const demo: Demo = {
  id: "waterfall-sheet",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const cliffA = S.props.block(2.6, 1.1, 1.0, S.mat.matte("graphite"));
    cliffA.position.set(0, 1.95, -0.75);
    const cliffB = S.props.block(1.1, 2.6, 0.9, S.mat.matte("stone"));
    cliffB.position.set(-1.35, 0, -0.55);
    const cliffC = S.props.block(1.0, 2.0, 0.9, S.mat.matte("graphite"));
    cliffC.position.set(1.35, 0, -0.55);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.55, 64), S.mat.plastic("teal"));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.02, 0.55);
    S.scene.add(cliffA, cliffB, cliffC, pool);
    const mat = studio.bind(S.track(createWaterfallSheetMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createWaterfallSheetMesh(mat));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.0, 4.8);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "筋が下へ流れる幕" : "止まった半透明の幕",
          lines: [
            `流れ倍率 ${fmt.num(u.uFlow!.value)} · 筋の強さ ${fmt.num(u.uStreak!.value)} · 90 列`,
            on ? `筋が ${fmt.num((5 / 6) * u.uFlow!.value)} 周/s で下へ流れる` : "筋が止まった幕",
          ],
        };
      },
      uniforms: [
        { key: "uFlow", label: "流れの速さの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uFlow!.value = v) },
        { key: "uStreak", label: "筋のコントラスト", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uStreak!.value = v) },
      ],
    };
  },
};
export default demo;

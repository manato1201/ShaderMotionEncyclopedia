/* 磁力線(双極子の場の線)。比較の off は「中心から放射状の直線」、on は「極へ戻る閉じた曲線」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createMagneticFieldLinesMaterial, createMagneticFieldLinesMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 1152;

const demo: Demo = {
  id: "magnetic-field-lines",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const north = S.props.block(0.34, 0.62, 0.34, S.mat.plastic("coral"));
    north.position.y = 1.45;
    const south = S.props.block(0.34, 0.62, 0.34, S.mat.ceramic("bone"));
    south.position.y = 0.83;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.55, 16), S.mat.metal("graphite"));
    stand.position.y = 0.27;
    S.scene.add(north, south, stand, S.props.mark(1.5, "coral"));
    const mat = studio.bind(S.track(createMagneticFieldLinesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createMagneticFieldLinesMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(3.0, 2.4, 4.6);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "極へ戻る閉じた曲線" : "中心から放射状の直線",
          lines: [
            `広がり倍率 ${fmt.num(u.uSpread!.value)} · 区間 ${fmt.num(u.uSegLen!.value)}m · 24 本`,
            on ? "r = L sin²θ · 波が極から極へ" : "放射状の直線",
          ],
        };
      },
      uniforms: [
        { key: "uSpread", label: "線の広がりの倍率", min: 0.7, max: 1.3, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSpread!.value = v) },
        { key: "uSegLen", label: "区間の長さ(m)", min: 0.04, max: 0.16, step: 0.01, value: 0.09, unit: "m", digits: 2, apply: (v) => (u.uSegLen!.value = v) },
      ],
    };
  },
};
export default demo;

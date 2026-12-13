/* 流れの場の線(ベクトル場を短い線で描く)。比較の off は「まっすぐ平行な線」、on は「場の向きに沿う線」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createFlowFieldLinesMaterial, createFlowFieldLinesMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 900;

const demo: Demo = {
  id: "flow-field-lines",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const srcA = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 24), S.mat.ceramic("bone"));
    srcA.position.set(-2.05, 1.35, 0);
    const srcB = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), S.mat.matte("graphite"));
    srcB.position.set(2.05, 1.35, 0);
    srcA.castShadow = srcB.castShadow = true;
    S.scene.add(srcA, srcB, S.props.mark(1.5, "teal"));
    const mat = studio.bind(S.track(createFlowFieldLinesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createFlowFieldLinesMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.4, 5.2);
    S.target.set(0, 1.3, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "場の向きに沿う線" : "まっすぐ平行な線",
          lines: [
            `bend ${fmt.num(on ? u.uBend!.value : 0)}m · 線分 ${fmt.num(u.uSegLen!.value)}m · 900 本`,
            on ? "dir = normalize(1, dy/dx, dz/dx)" : "dir = (1, 0, 0)",
          ],
        };
      },
      uniforms: [
        { key: "uBend", label: "流れのうねりの大きさ(m)", min: 0.0, max: 0.7, step: 0.01, value: 0.35, unit: "m", digits: 2, apply: (v) => (u.uBend!.value = v) },
        { key: "uSegLen", label: "線分の長さ(m)", min: 0.06, max: 0.3, step: 0.01, value: 0.16, unit: "m", digits: 2, apply: (v) => (u.uSegLen!.value = v) },
      ],
    };
  },
};
export default demo;

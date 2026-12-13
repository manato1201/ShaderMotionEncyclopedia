/* 磁石への引き寄せ。頂点シェーダーの deform で形を変える。
   比較の off は「引かれず球のまま」、on は「磁石側が尖って伸びる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createMagnetAttractVertexMaterial, magnet_attract_vertexGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "magnet-attract-vertex",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0.1, 1.15, 0) });
    S.scene.add(S.props.mark(1.7, "coral"));
    const ped = S.props.pedestal(0.85, 0.3, "coral");
    ped.position.set(-0.45, 0, 0);
    S.scene.add(ped);
    const magA = S.props.block(0.24, 0.85, 0.32, S.mat.glow("coral", 1.6));
    magA.position.set(1.15, 0.78, 0);
    const magB = S.props.block(0.24, 0.24, 0.32, S.mat.metal("stone"));
    magB.position.set(1.15, 0.54, 0);
    S.scene.add(magA, magB);

    const mat = studio.bind(S.track(createMagnetAttractVertexMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const mesh = new THREE.Mesh(magnet_attract_vertexGeometry(), mat);
    mesh.position.set(-0.45, 1.2, 0);
    mesh.castShadow = false; // 影の描画には変形が入らないので、接地の影と台座で置く
    S.scene.add(mesh);

    S.camera.fov = 34;
    S.camera.position.set(0.4, 1.9, 5.2);
    S.target.set(0.1, 1.15, 0);

    const amountAt = (t: number) => 0.5 - 0.5 * Math.cos((t / LOOP) * TAU);
    return {
      update(t, on) {
        const a = amountAt(t);
        u.uAmount!.value = a;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "磁石側が尖って伸びる" : "引かれず球のまま",
          lines: [
            `amount ${fmt.num(amountAt(t))} · strength ${fmt.num(u.uStrength!.value, 2)}`,
            on ? "pull = strength · a · w² · 6s / 1 周" : "pull = 0 · 6s / 1 周",
          ],
        };
      },
      uniforms: [
        {
          key: "uStrength", label: "引く強さ", min: 0.0, max: 0.8, step: 0.005,
          value: 0.55, digits: 2,
          apply: (v) => (u.uStrength!.value = v),
        },
      ],
    };
  },
};
export default demo;

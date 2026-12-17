/* 時間的アップサンプリングと超解像。比較の off は「低解像度のまま粗い」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createTemporalUpsamplingSuperResolutionMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "temporal-upsampling-super-resolution",
  still: 2.10,
  setup(S) {
    const studio = S.studio({ focus: new THREE.Vector3(0, 1.5, 0) });
    const mat = studio.bind(createTemporalUpsamplingSuperResolutionMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.05), mat);
    plate.position.set(0, 1.85, -0.7);
    plate.castShadow = true;
    S.scene.add(plate);
    const pedestal = S.props.pedestal(1.15, 0.42, "teal");
    pedestal.position.set(0, 0, 0.55);
    S.scene.add(pedestal);
    const figure = S.props.figure("bone");
    figure.scale.setScalar(0.55);
    figure.position.set(2.45, 0, 0.75);
    figure.rotation.y = -0.5;
    S.scene.add(figure);
    addDiagram(S.scene, { title: "時間的アップサンプリングと超解像", kind: "grid", off: "低解像度のまま粗い", on: "履歴蓄積で細部復元", note: "ジッタ標本を履歴蓄積", seed: 494 }, [-1.5, 2.6, 1.0], -0.15).scale.setScalar(0.78);
    S.camera.fov = 36;
    S.camera.position.set(-0.8, 2.3, 5.9);
    S.target.set(0, 1.7, -0.3);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "履歴の蓄積で細部が復元される" : "低解像度のまま粗い",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `freq ${fmt.num(u.uFreq!.value, 0)} · cycles ${fmt.num(u.uCycles!.value, 0)} · amp ${fmt.num(u.uAmp!.value, 2)}`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uFreq", label: "模様の細かさ", min: 2, max: 24, step: 1, value: 8, digits: 0, apply: (v) => (u.uFreq!.value = v) },
        { key: "uAmp", label: "揺れの大きさ", min: 0, max: 1, step: 0.05, value: 0.47, digits: 2, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

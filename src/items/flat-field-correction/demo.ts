/* フラットフィールド補正(周辺光量の校正)。比較の off は「周辺が暗くむらがある」。 */
import * as THREE from "three";
import { addDiagram } from "../../kit/diagram";
import { fmt } from "../../kit/hud";
import { createFlatFieldCorrectionMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "flat-field-correction",
  still: 2.80,
  setup(S) {
    const studio = S.studio({ focus: new THREE.Vector3(0, 1.5, 0) });
    const mat = studio.bind(createFlatFieldCorrectionMaterial());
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
    S.camera.fov = 36;
    S.camera.position.set(-0.8, 2.3, 5.9);
    S.target.set(0, 1.7, -0.3);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    addDiagram(S.scene, { title: "フラットフィールド補正", kind: "grid", off: "周辺が暗くむら", on: "割り算で均一化", note: "I ÷ フラット像", seed: 1851 }, [-3.95, 2.55, -1.3], 0.42);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 1.95;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.38));
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "割り算で均一に戻る" : "周辺が暗くむらがある",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `freq ${fmt.num(u.uFreq!.value, 0)} · cycles ${fmt.num(u.uCycles!.value, 0)} · amp ${fmt.num(u.uAmp!.value, 2)}`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uFreq", label: "模様の細かさ", min: 2, max: 24, step: 1, value: 13, digits: 0, apply: (v) => (u.uFreq!.value = v) },
        { key: "uAmp", label: "揺れの大きさ", min: 0, max: 1, step: 0.05, value: 0.54, digits: 2, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

/* 図地分離(主題と背景の割り当て)。比較の off は「割り当てが曖昧な模様」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createFigureGroundSegregationMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "figure-ground-segregation",
  still: 1.75,
  setup(S) {
    const studio = S.studio({ focus: new THREE.Vector3(0, 1.5, 0) });
    const mat = studio.bind(createFigureGroundSegregationMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.75), mat);
    plate.position.set(0, 1.8, -0.7);
    plate.castShadow = true;
    S.scene.add(plate);
    const pedestal = S.props.pedestal(1.15, 0.42, "teal");
    pedestal.position.set(0, 0, 0.55);
    S.scene.add(pedestal);
    const figure = S.props.figure("bone");
    figure.scale.setScalar(0.82);
    figure.position.set(1.85, 0, 0.75);
    figure.rotation.y = -0.5;
    S.scene.add(figure);
    S.camera.fov = 36;
    S.camera.position.set(-1.6, 2.6, 5.4);
    S.target.set(0, 1.55, -0.3);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    addDiagram(S.scene, { title: "図地分離", kind: "split", off: "割り当てが曖昧な模様", on: "主題と背景が定まる", note: "輪郭は図側に属する", seed: 27 }, [-1.5, 2.6, 0.0], -0.02).scale.setScalar(0.72);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "主題と背景が定まる模様" : "割り当てが曖昧な模様",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `freq ${fmt.num(u.uFreq!.value, 0)} · cycles ${fmt.num(u.uCycles!.value, 0)} · amp ${fmt.num(u.uAmp!.value, 2)}`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uFreq", label: "模様の細かさ", min: 2, max: 24, step: 1, value: 9, digits: 0, apply: (v) => (u.uFreq!.value = v) },
        { key: "uAmp", label: "揺れの大きさ", min: 0, max: 1, step: 0.05, value: 0.42, digits: 2, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

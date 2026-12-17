/* 箱の距離関数。比較の off は「角でも四角く距離が伸びると思う」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSdfBoxDistanceMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "sdf-box-distance",
  still: 1.75,
  setup(S) {
    const studio = S.studio({ focus: new THREE.Vector3(0, 1.5, 0) });
    const mat = studio.bind(createSdfBoxDistanceMaterial());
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
    addDiagram(S.scene, { title: "箱の距離関数", kind: "geometry", off: "角でも四角く伸びる", on: "角外で等高線丸い", note: "length(max(q,0))+min", seed: 417 }, [-1.5, 2.6, 1.0], -0.15).scale.setScalar(0.78);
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
          tag: on ? "角の外側で等高線が丸くなる" : "角でも四角く距離が伸びると思う",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `freq ${fmt.num(u.uFreq!.value, 0)} · cycles ${fmt.num(u.uCycles!.value, 0)} · amp ${fmt.num(u.uAmp!.value, 2)}`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uFreq", label: "模様の細かさ", min: 2, max: 24, step: 1, value: 6, digits: 0, apply: (v) => (u.uFreq!.value = v) },
        { key: "uAmp", label: "揺れの大きさ", min: 0, max: 1, step: 0.05, value: 0.225, digits: 2, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

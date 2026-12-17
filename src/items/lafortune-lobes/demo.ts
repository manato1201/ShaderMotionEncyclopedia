/* ラフォーチュンのローブ表現。比較の off は「山が一つの反射」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createLafortuneLobesMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "lafortune-lobes",
  still: 1.40,
  setup(S) {
    const studio = S.studio({ focus: new THREE.Vector3(0, 1.5, 0) });
    addDiagram(S.scene, { title: "ラフォーチュン・ローブ", kind: "arrows", off: "山1つの反射", on: "複数ローブの和", note: "Σ lobe_i (C_i·L)^n_i", seed: 256 }, [-1.55, 2.52, 0.3], 0.3).scale.setScalar(0.58);
    const mat = studio.bind(createLafortuneLobesMaterial());
    const plate = new THREE.Mesh(new THREE.SphereGeometry(1.25, 64, 44), mat);
    plate.position.set(0, 1.65, -0.2);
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
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "複数ローブの和の反射" : "山が一つの反射",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `freq ${fmt.num(u.uFreq!.value, 0)} · cycles ${fmt.num(u.uCycles!.value, 0)} · amp ${fmt.num(u.uAmp!.value, 2)}`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uFreq", label: "模様の細かさ", min: 2, max: 24, step: 1, value: 4, digits: 0, apply: (v) => (u.uFreq!.value = v) },
        { key: "uAmp", label: "揺れの大きさ", min: 0, max: 1, step: 0.05, value: 0.5, digits: 2, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

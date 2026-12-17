/* 異方性フィルタリングとフットプリント。比較の off は「奥の模様が潰れてぼける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAnisotropicFootprintFilteringMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "anisotropic-footprint-filtering",
  still: 2.10,
  setup(S) {
    const studio = S.studio({ focus: new THREE.Vector3(0, 1.5, 0) });
    const mat = studio.bind(createAnisotropicFootprintFilteringMaterial());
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
    S.camera.position.set(-1.98, 2.46, 8.07);
    S.target.set(-0.9, 1.85, -0.3);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    addDiagram(S.scene, { title: "異方性フットプリント", kind: "distribution", off: "奥の模様が潰れてぼける", on: "長軸に沿って拾い細部が残る", note: "taps along major axis a>>b", seed: 25 }, [-2.55, 2.2, 0.05], 0.16).scale.setScalar(0.92);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "長軸に沿って拾い細部が残る" : "奥の模様が潰れてぼける",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `freq ${fmt.num(u.uFreq!.value, 0)} · cycles ${fmt.num(u.uCycles!.value, 0)} · amp ${fmt.num(u.uAmp!.value, 2)}`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uFreq", label: "模様の細かさ", min: 2, max: 24, step: 1, value: 9, digits: 0, apply: (v) => (u.uFreq!.value = v) },
        { key: "uAmp", label: "揺れの大きさ", min: 0, max: 1, step: 0.05, value: 0.52, digits: 2, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

/* 鏡面エイリアシングと法線分散。比較の off は「ハイライトが点滅して荒れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSpecularAliasingNormalVarianceMaterial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "specular-aliasing-normal-variance",
  still: 1.40,
  setup(S) {
    const studio = S.studio({ focus: new THREE.Vector3(0, 1.5, 0) });
    const mat = studio.bind(createSpecularAliasingNormalVarianceMaterial());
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
    addDiagram(S.scene, { title: "鏡面エイリアシングと法線分散", kind: "curve", off: "ハイライト点滅し荒れる", on: "粗さ化し安定", note: "法線分散を粗さへ加算", seed: 459 }, [-1.3, 2.35, 1.25], -0.15).scale.setScalar(0.62);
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
          tag: on ? "粗さに変換され安定した艶になる" : "ハイライトが点滅して荒れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `freq ${fmt.num(u.uFreq!.value, 0)} · cycles ${fmt.num(u.uCycles!.value, 0)} · amp ${fmt.num(u.uAmp!.value, 2)}`,
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uFreq", label: "模様の細かさ", min: 2, max: 24, step: 1, value: 11, digits: 0, apply: (v) => (u.uFreq!.value = v) },
        { key: "uAmp", label: "揺れの大きさ", min: 0, max: 1, step: 0.05, value: 0.33, digits: 2, apply: (v) => (u.uAmp!.value = v) },
      ],
    };
  },
};
export default demo;

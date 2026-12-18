/* 横ずれのグリッチ登場。箱が横の帯ごとにずれて現れ、安定して、また乱れる。比較の off は一様に出る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createGlitchSliceMaterial, glitchEnvelope, GLITCH_AMP } from "./three";
import { vaseGeometry } from "../../kit/dressing";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "glitch-slice",
  still: 0.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "coral");
    S.scene.add(ped, S.props.mark(1.25, "coral"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createGlitchSliceMaterial());
    const body = new THREE.Mesh(vaseGeometry(1.15), mat);
    body.position.y = top + 0.72;
    S.scene.add(body);
    const shadow = studio.contactShadow(0.72, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.7, 2.2, 3.6);
    S.target.set(0, top + 0.62, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uAmp!.value = on ? GLITCH_AMP * glitchEnvelope(t) : 0;
        body.rotation.y = 0.35 + Math.sin((t / 6) * Math.PI * 2) * 0.08;
      },
      hud(t, on) {
        return {
          tag: on ? "帯ごとに左右にずれて現れる" : "一様に出る",
          lines: [
            `amp ${fmt.num(on ? GLITCH_AMP * glitchEnvelope(t) : 0, 3)}`,
            "帯 12 本 · 切り替え 8 回/s",
          ],
        };
      },
      select: [body],
    };
  },
};
export default demo;

/* 燃える縁で消える。台座の上の箱が、縁を赤く光らせ炭にしながら燃え尽きる。比較の off は「一様に消える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { burnProgress, createBurnEdgeMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "burn-edge",
  still: 2.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.3, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createBurnEdgeMaterial());
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05, 24, 24, 24), mat);
    box.position.y = top + 0.62;
    S.scene.add(box);
    const shadow = studio.contactShadow(0.8, 0.6);
    shadow.position.y = top + 0.004;
    S.camera.fov = 30;
    S.camera.position.set(2.6, 2.1, 3.6);
    S.target.set(0, top + 0.55, 0);
    const basePos = S.camera.position.clone();
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        const p = burnProgress(t);
        u.uProgress!.value = p;
        u.uTime!.value = t;
        u.uFade!.value = on ? 0 : 1;
        const a = (t / 6) * TAU;
        box.rotation.y = 0.5 + Math.sin(a) * 0.35;
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - 0.65 * p);
        const sway = Math.sin(a) * 0.08;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(t, on) {
        return {
          tag: on ? "縁が赤く光り炭になる" : "一様に消える",
          lines: [
            `progress ${fmt.num(burnProgress(t))}`,
            on ? `edge ${fmt.num(u.uEdgeWidth!.value, 3)} · char ${fmt.num(u.uCharWidth!.value, 2)}` : "alpha = 1 − progress",
          ],
        };
      },
      uniforms: [
        { key: "uEdgeWidth", label: "光る縁の幅", min: 0.01, max: 0.25, step: 0.005, value: 0.06, digits: 3, apply: (v) => (u.uEdgeWidth!.value = v) },
        { key: "uCharWidth", label: "炭の帯の幅", min: 0, max: 0.5, step: 0.01, value: 0.16, digits: 2, apply: (v) => (u.uCharWidth!.value = v) },
        { key: "uNoiseScale", label: "ノイズの細かさ", min: 0.5, max: 8, step: 0.1, value: 2.2, digits: 1, apply: (v) => (u.uNoiseScale!.value = v) },
        { key: "uGlow", label: "縁の明るさ", min: 0, max: 14, step: 0.1, value: 6, digits: 1, apply: (v) => (u.uGlow!.value = v) },
      ],
    };
  },
};
export default demo;

/* 高さで薄れて現れる(柔らかい境目)。比較の off は「透明度で一様に出す」、on は「高さの帯で薄れて現れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createHeightFadeInMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "height-fade-in",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.18, "violet");
    S.scene.add(ped, S.props.mark(1.3, "violet"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createHeightFadeInMaterial({ base: "#e4dfd6", edge: "#9a8cff" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const fig = S.props.figure();
    fig.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = mat; m.castShadow = false; } });
    fig.position.y = 0.02; S.scene.add(fig); setCenter(0.9); stage.select = ped;
    shadow.position.y = 0.004;
    S.camera.fov = 32;
    S.camera.position.set(1.6, 1.5, 4.6);
    S.target.set(0, 0.9, 0);
    return {
      update(t, on) {
        const p = revealProgress(t);
        for (const m of mats) {
          (m.uniforms.uProgress as THREE.IUniform<number>).value = p;
          (m.uniforms.uFade as THREE.IUniform<number>).value = on ? 0 : 1;
        }
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.5 * p;
        stage.extra(p, on, t);
      },
      hud(t, on) {
        const p = revealProgress(t);
        return {
          tag: on ? "高さの帯で薄れて現れる" : "透明度で一様に出す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `soft ${fmt.num(u.uParam!.value, 2)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "ぼかしの幅", min: 0.05, max: 0.8, step: 0.01, value: 0.35, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "境目の明るさ", min: 0, max: 10, step: 0.1, value: 1.2, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

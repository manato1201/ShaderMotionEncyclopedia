/* 二重の縁が光るディゾルブ。比較の off は「縁なしで溶ける」、on は「二重の縁を光らせて溶ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createEdgeGlowDissolveMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "edge-glow-dissolve",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "coral");
    S.scene.add(ped, S.props.mark(1.3, "coral"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createEdgeGlowDissolveMaterial({ base: "#3a3f47", edge: "#ff6f61" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.55, 0.2, 220, 32, 2, 3), mat);
    knot.position.y = top + 0.82; S.scene.add(knot); setCenter(top + 0.82);
    stage.extra = (_p, _on, t) => { knot.rotation.y = Math.sin((t / 6) * Math.PI * 2) * 0.5; };
    S.camera.fov = 32;
    S.camera.position.set(2.3, 2.0, 4.8);
    S.target.set(0, 1.3, 0);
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
          tag: on ? "二重の縁を光らせて溶ける" : "縁なしで溶ける",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `scale ${fmt.num(u.uParam!.value, 1)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : "edge 0 · alpha 1",
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "ノイズの細かさ", min: 1, max: 6, step: 0.1, value: 3.2, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "縁の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

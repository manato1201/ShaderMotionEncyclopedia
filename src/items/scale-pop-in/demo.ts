/* 弾んで大きくなる出現(行き過ぎつき)。比較の off は「透明度で一様に出す」、on は「行き過ぎつきで弾んで出る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createScalePopInMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "scale-pop-in",
  still: 1.35,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.3, "teal"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createScalePopInMaterial({ base: "#e4dfd6", edge: "#3fd8c7" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat);
    gem.position.y = 1.45; S.scene.add(gem); setCenter(1.45);
    const spots: [number, number, number][] = [[-0.95, 1.0, 0.15], [0.95, 1.05, 0.3], [-0.8, 1.95, 0.45], [0.85, 2.0, 0.6]];
    for (const [x, y, delay] of spots) {
      const m = studio.bind(S.track(createScalePopInMaterial({ base: "#8d939b", edge: "#3fd8c7", delay })));
      mats.push(m);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 48, 32), m);
      orb.position.set(x, y, 0); S.scene.add(orb);
    }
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
          tag: on ? "行き過ぎつきで弾んで出る" : "透明度で一様に出す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `overshoot ${fmt.num(u.uParam!.value, 1)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "行き過ぎの強さ", min: 0, max: 3, step: 0.1, value: 1.7, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "縁の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

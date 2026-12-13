/* 粒子が集まって形になる。比較の off は「集まった形を透明度で出す」、on は「粒子を集めて形にする」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleAssembleMaterial, createParticleAssemblePoints, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "particle-assemble",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "violet");
    S.scene.add(ped, S.props.mark(1.3, "violet"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createParticleAssembleMaterial({ base: "#e4dfd6", edge: "#9a8cff" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const points = createParticleAssemblePoints(mat);
    points.position.y = top + 0.85; S.scene.add(points); setCenter(top + 0.85);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0),
      S.track(new THREE.MeshStandardMaterial({ color: "#101317", emissive: "#9a8cff", emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.25, flatShading: true })));
    core.position.y = top + 0.85; S.scene.add(core); stage.select = core;
    stage.extra = (_p, _on, t) => { const sway = Math.sin((t / 6) * Math.PI * 2); points.rotation.y = sway * 0.35; core.rotation.y = sway * 0.6; };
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
          tag: on ? "粒子を集めて形にする" : "集まった形を透明度で出す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `scatter ${fmt.num(u.uParam!.value, 2)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "散らばりの距離", min: 0.3, max: 2, step: 0.05, value: 1.1, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "粒の明るさ", min: 0, max: 10, step: 0.1, value: 2.2, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

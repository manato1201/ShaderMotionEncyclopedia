/* 市松ワイプ(格子が斜めに埋まる)。比較の off は「透明度で一様に出す」、on は「市松の格子を斜めに埋める」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createCheckerWipeMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "checker-wipe",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "coral");
    S.scene.add(ped, S.props.mark(1.3, "coral"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createCheckerWipeMaterial({ base: "#e4dfd6", edge: "#ff6f61" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.7, 0.12), mat);
    slab.position.y = 1.45; S.scene.add(slab); setCenter(1.45);
    const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 20, 72), mat);
    emblem.position.set(0, 1.45, 0.16); S.scene.add(emblem);
    for (const x of [-0.85, 0.85]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 16), S.mat.metal("graphite")); post.position.set(x, 0.9, -0.1); S.scene.add(post); }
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
          tag: on ? "市松の格子を斜めに埋める" : "透明度で一様に出す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `cols ${fmt.num(u.uParam!.value, 0)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "横の格子数", min: 4, max: 14, step: 1, value: 8, digits: 0, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "縁の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

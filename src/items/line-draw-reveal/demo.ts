/* 線が描かれて形になる。比較の off は「透明度で一様に出す」、on は「先端を光らせて描く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createLineDrawRevealMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "line-draw-reveal",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.3, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createLineDrawRevealMaterial({ base: "#e4dfd6", edge: "#ffb056" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 180; i++) {
      const u = i / 180, a = u * Math.PI * 2 * 3;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.58, 0.5 + u * 1.65, Math.sin(a) * 0.58));
    }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 360, 0.045, 12), mat);
    S.scene.add(tube); setCenter(1.3);
    const start = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 18), S.mat.glow("amber", 2.4));
    start.position.copy(pts[0]!); S.scene.add(start); stage.select = start;
    S.camera.fov = 32;
    S.camera.position.set(2.4, 2.0, 4.6);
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
          tag: on ? "先端を光らせて描く" : "透明度で一様に出す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `tip ${fmt.num(u.uParam!.value, 2)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "先端の光の幅", min: 0.01, max: 0.2, step: 0.01, value: 0.06, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "縁の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

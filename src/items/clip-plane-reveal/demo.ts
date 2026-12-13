/* クリッピング平面で断面を見せて現れる。比較の off は「透明度で一様に出す」、on は「平面で切って断面を見せる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createClipPlaneRevealMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "clip-plane-reveal",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.3, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createClipPlaneRevealMaterial({ base: "#e4dfd6", edge: "#ffb056" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.52, 0.2, 220, 32, 2, 3), mat);
    knot.position.y = top + 0.78; S.scene.add(knot); setCenter(top + 0.78);
    const guide = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1),
      S.track(new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false })));
    S.scene.add(guide);
    stage.extra = (p, on) => {
      knot.rotation.y = -0.4;
      const a = (u.uParam!.value * Math.PI) / 180;
      const n = new THREE.Vector3(Math.sin(a), 0.25, Math.cos(a)).normalize();
      guide.visible = on && p > 0.01 && p < 0.99;
      guide.position.set(0, top + 0.78, 0).addScaledVector(n, -0.8 + 1.6 * p);
      guide.lookAt(guide.position.clone().add(n));
    };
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
          tag: on ? "平面で切って断面を見せる" : "透明度で一様に出す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `angle ${fmt.num(u.uParam!.value, 0)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "平面の角度", min: 0, max: 90, step: 1, value: 25, unit: "°", digits: 0, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "縁の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

/* 幕が左右に開いて現れる。比較の off は「幕を透明にして消す」、on は「幕を左右に開く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createCurtainOpenRevealMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "curtain-open-reveal",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.3, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createCurtainOpenRevealMaterial({ base: "#5b4a8a", edge: "#ffb056" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    S.scene.add(S.props.gantry(2.7, 2.45, "amber"));
    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0),
      S.track(new THREE.MeshStandardMaterial({ color: "#101317", emissive: "#ffb056", emissiveIntensity: 0.7, metalness: 0.6, roughness: 0.25, flatShading: true })));
    gem.position.set(0, top + 0.62, -0.25); gem.castShadow = true; S.scene.add(gem); stage.select = gem; setCenter(1.3);
    const panels: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const m = studio.bind(S.track(createCurtainOpenRevealMaterial({ base: "#5b4a8a", edge: "#ffb056", side })));
      mats.push(m);
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.95, 64, 24), m);
      panel.position.set(side * 0.59, 1.32, 0.35); S.scene.add(panel); panels.push(panel);
    }
    stage.extra = (p, on) => {
      panels.forEach((panel, i) => {
        const side = i === 0 ? -1 : 1;
        panel.position.x = side * (0.59 + (on ? p * 0.82 : 0));
        panel.scale.x = on ? 1 - p * 0.45 : 1;
      });
    };
    S.camera.fov = 32;
    S.camera.position.set(0.4, 1.7, 5.2);
    S.target.set(0, 1.25, 0);
    return {
      update(t, on) {
        const p = revealProgress(t);
        for (const m of mats) {
          (m.uniforms.uProgress as THREE.IUniform<number>).value = p;
          (m.uniforms.uFade as THREE.IUniform<number>).value = on ? 0 : 1;
        }
        (shadow.material as THREE.MeshBasicMaterial).opacity = 0.5 * 1;
        stage.extra(p, on, t);
      },
      hud(t, on) {
        const p = revealProgress(t);
        return {
          tag: on ? "幕を左右に開く" : "幕を透明にして消す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `folds ${fmt.num(u.uParam!.value, 0)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(1 - p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "ひだの細かさ", min: 10, max: 40, step: 1, value: 26, digits: 0, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "継ぎ目の明るさ", min: 0, max: 10, step: 0.1, value: 1.6, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

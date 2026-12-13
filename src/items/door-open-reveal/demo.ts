/* 両開きの扉が開いて現れる。比較の off は「扉を透明にして消す」、on は「両開きの扉を開く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createDoorOpenRevealMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "door-open-reveal",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.3, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createDoorOpenRevealMaterial({ base: "#4a4238", edge: "#ffb056" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0),
      S.track(new THREE.MeshStandardMaterial({ color: "#101317", emissive: "#ffb056", emissiveIntensity: 0.7, metalness: 0.6, roughness: 0.25, flatShading: true })));
    gem.position.set(0, top + 0.62, -0.35); gem.castShadow = true; S.scene.add(gem); stage.select = gem; setCenter(1.3);
    for (const x of [-1.08, 1.08]) { const post = S.props.block(0.18, 2.3, 0.24, S.mat.matte("graphite")); post.position.set(x, 0, 0.25); S.scene.add(post); }
    const lintel = S.props.block(2.4, 0.18, 0.24, S.mat.matte("graphite")); lintel.position.set(0, 2.3, 0.25); S.scene.add(lintel);
    const hinges: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const m = studio.bind(S.track(createDoorOpenRevealMaterial({ base: "#4a4238", edge: "#ffb056", side })));
      mats.push(m);
      const hinge = new THREE.Group(); hinge.position.set(side * 0.99, 1.22, 0.25);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.24, 0.07), m);
      slab.position.x = -side * 0.49; hinge.add(slab); S.scene.add(hinge); hinges.push(hinge);
    }
    stage.extra = (p, on) => {
      hinges.forEach((hinge, i) => { const side = i === 0 ? -1 : 1; hinge.rotation.y = on ? -side * p * 1.85 : 0; });
    };
    S.camera.fov = 32;
    S.camera.position.set(0.6, 1.7, 5.4);
    S.target.set(0, 1.2, 0);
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
          tag: on ? "両開きの扉を開く" : "扉を透明にして消す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `groove ${fmt.num(u.uParam!.value, 2)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(1 - p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "溝の深さ", min: 0, max: 0.8, step: 0.01, value: 0.45, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "継ぎ目の明るさ", min: 0, max: 10, step: 0.1, value: 1.8, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

/* 放射ワイプ(角度で扇形に開く)。比較の off は「透明度で一様に出す」、on は「角度の順に扇形に開く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRadialWipeMaskMaterial, revealProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "radial-wipe-mask",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "violet");
    S.scene.add(ped, S.props.mark(1.3, "violet"));
    const top = ped.userData.top as number;
    const mat = studio.bind(S.track(createRadialWipeMaskMaterial({ base: "#e4dfd6", edge: "#9a8cff" })));
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const setCenter = (y: number) => {
      for (const m of mats) (m.uniforms.uCenter as THREE.IUniform<THREE.Vector3>).value.set(0, y, 0);
    };
    const stage: { select: THREE.Object3D; extra: (p: number, on: boolean, t: number) => void } = { select: ped, extra: () => {} };
    const shadow = studio.contactShadow(0.85, 0.5);
    shadow.position.y = top + 0.004;

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 72), mat);
    disc.rotation.x = Math.PI / 2; disc.position.y = 1.5; S.scene.add(disc); setCenter(1.5);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.035, 12, 96), S.mat.metal("graphite"));
    frame.position.y = 1.5; S.scene.add(frame); stage.select = frame;
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), S.mat.glow("violet", 2.2));
    hub.position.set(0, 1.5, 0.1); S.scene.add(hub);
    for (const x of [-0.7, 0.7]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 16), S.mat.metal("graphite")); post.position.set(x, 0.85, -0.08); S.scene.add(post); }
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
          tag: on ? "角度の順に扇形に開く" : "透明度で一様に出す",
          lines: [
            `progress ${fmt.num(p)}`,
            on ? `start ${fmt.num(u.uParam!.value, 0)} · glow ${fmt.num(u.uEdgeGlow!.value, 1)}` : `alpha = ${fmt.num(p)}`,
          ],
        };
      },
      select: [stage.select],
      uniforms: [
        { key: "uParam", label: "開始角", min: 0, max: 360, step: 5, value: 90, unit: "°", digits: 0, apply: (v) => { for (const m of mats) (m.uniforms.uParam as THREE.IUniform<number>).value = v; } },
        { key: "uEdgeGlow", label: "縁の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => { for (const m of mats) (m.uniforms.uEdgeGlow as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;

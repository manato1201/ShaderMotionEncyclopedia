/* ジェル。比較の off は「硬く不透明な塊」、on は「半透明でぷるぷる揺れるジェル」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { GEL_JELLY_LOOP, createGelJellyMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "gel-jelly",
  still: 0.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createGelJellyMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    mat.depthWrite = false;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.8, 0.09, 48), S.mat.ceramic("bone"));
    plate.position.y = 0.32; plate.castShadow = true; plate.receiveShadow = true; S.scene.add(plate);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.3, 32), S.mat.ceramic("bone"));
    stem.position.y = 0.15; S.scene.add(stem);
    const gel = new THREE.Mesh(new THREE.SphereGeometry(0.78, 64, 48), mat);
    gel.scale.set(1, 0.74, 1); gel.position.y = 0.82; gel.renderOrder = 2; S.scene.add(gel);
    for (const [x, y, z, c] of [[-0.3, 0.72, 0.25, "coral"], [0.28, 0.95, 0.18, "amber"], [0.05, 0.62, -0.3, "teal"], [-0.15, 1.02, -0.15, "violet"]] as const) {
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 18), S.mat.plastic(c));
      fruit.position.set(x, y, z); S.scene.add(fruit);
    }
    const subject = gel;
    S.camera.fov = 36; S.camera.position.set(2.2, 1.9, 4.2); S.target.set(0, 0.85, 0);
    const extraUpdate = (_t: number, _on: boolean) => {};
    const hudLines = (t: number, on: boolean) => {
      const jig = Math.sin((t / 6) * Math.PI * 2 * 3) * 0.07 * u.uAmount!.value * (on ? 1 : 0);
      return [on ? `縦の潰れ ${fmt.pct(Math.abs(jig))} · 横の膨らみ ${fmt.pct(Math.abs(jig) * 0.7)}` : "揺れ 0 · 不透明"];
    };

    return {
      update(t, on) {
        for (const m of mats) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
        }
        extraUpdate(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "半透明でぷるぷる揺れるジェル" : "硬く不透明な塊",
          lines: [
            `t ${fmt.sec(((t % GEL_JELLY_LOOP) + GEL_JELLY_LOOP) % GEL_JELLY_LOOP)} / ${GEL_JELLY_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "揺れの強さ", min: 0.0, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;

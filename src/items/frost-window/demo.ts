/* 窓の霜。比較の off は「澄んだガラス越しの夜空」、on は「縁から広がる白い霜の結晶」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { FROST_WINDOW_LOOP, createFrostWindowMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "frost-window",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createFrostWindowMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.25), mat);
    pane.position.set(0, 1.75, -0.6); S.scene.add(pane);
    const frameMat = S.mat.matte("graphite");
    const bar = (w: number, h: number, x: number, y: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), frameMat);
      b.position.set(x, y, -0.55); b.castShadow = true; S.scene.add(b); return b;
    };
    bar(3.85, 0.14, 0, 2.94); bar(3.85, 0.14, 0, 0.56);
    bar(0.14, 2.5, -1.86, 1.75); bar(0.14, 2.5, 1.86, 1.75);
    bar(0.07, 2.25, 0, 1.75); bar(3.6, 0.07, 0, 1.75);
    const sill = S.props.block(4.1, 0.09, 0.42, S.mat.ceramic("bone"));
    sill.position.set(0, 0.42, -0.42); S.scene.add(sill);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 24), S.mat.ceramic("coral"));
    pot.position.set(-1.35, 0.64, -0.42); pot.castShadow = true; S.scene.add(pot);
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.42, 8), S.mat.matte("#3f7a4d"));
      const a = (i / 7) * Math.PI * 2;
      leaf.position.set(-1.35 + Math.cos(a) * 0.07, 0.95, -0.42 + Math.sin(a) * 0.07);
      leaf.rotation.set(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); S.scene.add(leaf);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), S.mat.glow("amber", 2.6));
    lamp.position.set(1.45, 0.72, -0.35); S.scene.add(lamp);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 0.22, 16), S.mat.metal("graphite"));
    lampBase.position.set(1.45, 0.56, -0.35); S.scene.add(lampBase);
    const subject = pane;
    S.camera.fov = 36; S.camera.position.set(0.7, 1.85, 3.9); S.target.set(0, 1.7, -0.5);
    const extraUpdate = (_t: number, _on: boolean) => {};
    const hudLines = (t: number, on: boolean) => {
      const growth = u.uAmount!.value * (0.78 + 0.22 * Math.sin((t / 8) * Math.PI * 2));
      return [on ? `霜の到達 ${fmt.num(growth)} · 結晶 voronoi 14×9` : "霜なし · 月と星だけ"];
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
          tag: on ? "縁から広がる白い霜の結晶" : "澄んだガラス越しの夜空",
          lines: [
            `t ${fmt.sec(((t % FROST_WINDOW_LOOP) + FROST_WINDOW_LOOP) % FROST_WINDOW_LOOP)} / ${FROST_WINDOW_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "霜の広がり", min: 0.2, max: 1.0, step: 0.01, value: 0.62, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;

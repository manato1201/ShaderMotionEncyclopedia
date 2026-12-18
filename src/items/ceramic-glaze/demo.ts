/* 陶器の釉薬。比較の off は「釉薬なしの素地」、on は「つやと貫入のある釉薬」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { CERAMIC_GLAZE_LOOP, createCeramicGlazeMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "ceramic-glaze",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = studio.bind(createCeramicGlazeMaterial());
    const mats: THREE.ShaderMaterial[] = [mat];
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const pts: THREE.Vector2[] = [];
    for (const [r, y] of [[0.01, 0], [0.42, 0], [0.5, 0.08], [0.62, 0.45], [0.58, 0.95], [0.4, 1.35], [0.3, 1.55], [0.34, 1.72], [0.38, 1.8]] as const)
      pts.push(new THREE.Vector2(r, y));
    const vase = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), mat);
    vase.position.y = 0.12; S.scene.add(vase);
    const table = S.props.block(2.6, 0.12, 1.6, S.mat.matte("graphite"));
    S.scene.add(table);
    const cupPts = [new THREE.Vector2(0.01, 0), new THREE.Vector2(0.2, 0), new THREE.Vector2(0.26, 0.12), new THREE.Vector2(0.28, 0.34)];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 48), S.mat.ceramic("bone"));
    cup.position.set(0.95, 0.12, 0.25); cup.castShadow = true; S.scene.add(cup);
    const subject = vase;
    S.camera.fov = 36; S.camera.position.set(2.0, 1.7, 4.3); S.target.set(0, 0.95, 0);
    const extraUpdate = (t: number, _on: boolean) => { vase.rotation.y = Math.sin((t / 8) * Math.PI * 2) * 0.5; };
    const hudLines = (_t: number, on: boolean) => [
      on ? `gloss ${fmt.num(u.uAmount!.value, 1)} · 鏡面指数 90 · 貫入 28×18` : "素地 · つやなし",
    ];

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
          tag: on ? "つやと貫入のある釉薬" : "釉薬なしの素地",
          lines: [
            `t ${fmt.sec(((t % CERAMIC_GLAZE_LOOP) + CERAMIC_GLAZE_LOOP) % CERAMIC_GLAZE_LOOP)} / ${CERAMIC_GLAZE_LOOP}s`,
            ...hudLines(t, on),
          ],
        };
      },
      select: [subject],
      uniforms: [
        { key: "uAmount", label: "つやの強さ", min: 0.0, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => { for (const m of mats) (m.uniforms as Record<string, THREE.IUniform<number>>).uAmount!.value = v; } },
      ],
    };
  },
};
export default demo;

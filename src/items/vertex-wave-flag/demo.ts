/* 頂点の波(旗のはためき)。門形の枠の左の柱を竿にして、布の旗を吊る。
   比較の off は「止まった板」、on は「根元から先端へ伝わる波」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createFlagGeometry, createFlagMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 4;

const demo: Demo = {
  id: "vertex-wave-flag",
  still: 0.7,
  setup(S) {
    const studio = S.studio({ keyAzimuth: 35, keyElevation: 40, focus: new THREE.Vector3(0, 1.2, 0) });
    const W = 1.9, H = 1.05;
    const mat = studio.bind(S.track(createFlagMaterial({ w: W, h: H }, { base: "#e4dfd6", stripe: "#ff6f61", loop: LOOP })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const gantryW = 2.6, gantryH = 2.4;
    const gantry = S.props.gantry(gantryW, gantryH, "coral");
    S.scene.add(gantry);

    // 旗: 左の柱(竿)に根元を留める
    const flag = new THREE.Mesh(createFlagGeometry(W, H), mat);
    const poleX = -gantryW / 2;
    const cy = gantryH - 0.14 - H / 2;
    flag.position.set(poleX + 0.065, cy, 0);
    flag.castShadow = false; // 影の描画は変形しない(notes の注意を参照)
    S.scene.add(flag);
    // 留め具(柱を巻く小さな輪)
    for (const y of [cy + H / 2 - 0.04, cy - H / 2 + 0.04]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 32), S.mat.metal("stone"));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(poleX, y, 0);
      ring.castShadow = true;
      S.scene.add(ring);
    }
    const mark = S.props.mark(0.5, "coral");
    mark.position.x = poleX;
    S.scene.add(mark);

    S.camera.fov = 36;
    S.camera.position.set(2.5, 2.05, 3.3);
    S.target.set(-0.35, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uWaveOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "竿からの距離で位相を遅らせる" : "止まった板",
          lines: [
            on ? `z = ${fmt.num(u.uAmp!.value)} · u^1.3 · sin(2π(${fmt.num(u.uWaves!.value, 1)}u − 2t/${LOOP}))` : "z = 0",
            `t ${fmt.sec(t)} · 波 ${LOOP / 2}s / 周`,
          ],
        };
      },
      uniforms: [
        { key: "uAmp", label: "先端の振れ幅", min: 0, max: 0.4, step: 0.005, value: 0.2, digits: 3, apply: (v) => (u.uAmp!.value = v) },
        { key: "uWaves", label: "波の数", min: 0.5, max: 3, step: 0.05, value: 1.4, digits: 2, apply: (v) => (u.uWaves!.value = v) },
        { key: "uFlutter", label: "細かいはためき", min: 0, max: 0.05, step: 0.001, value: 0.015, digits: 3, apply: (v) => (u.uFlutter!.value = v) },
      ],
    };
  },
};
export default demo;

/* トルシェのタイル。床に敷いた円板と、その上でゆっくり回る角丸の箱に同じ模様を当てる。線の上を光が流れる。
   比較の off は「格子の線」、on は「セルごとに向きを変えた 4 分円(つながる迷路)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createTruchetMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const CYCLES = 3; // ループの間に光が進む区間の数(整数)

const demo: Demo = {
  id: "truchet-tiles",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.4, 0) });
    const floorMat = studio.bind(S.track(createTruchetMaterial({ cell: 0.4 })));
    const boxMat = studio.bind(S.track(createTruchetMaterial({ cell: 0.25 })));
    const mats = [floorMat, boxMat].map((m) => m.uniforms as Record<string, THREE.IUniform<number>>);

    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.6, 128), floorMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.004;
    disc.receiveShadow = true;
    const box = S.props.block(1, 1, 1, boxMat);
    box.position.y = 0.15;
    const spin = new THREE.Group();
    spin.add(box);
    S.scene.add(disc, spin, S.props.mark(2.7, "teal"));
    const sh = studio.contactShadow(0.9, 0.6);
    sh.position.y = 0.006;

    S.camera.fov = 34;
    S.camera.position.set(2.2, 3.0, 4.4);
    S.target.set(0, 0.35, 0);
    const lab = mats[0]!;

    return {
      update(t, on) {
        spin.rotation.y = (t / LOOP) * TAU * 0.25;
        for (const u of mats) {
          u.uTruchetOn!.value = on ? 1 : 0;
          u.uFlow!.value = (t / LOOP) * CYCLES;
          u.uWidth!.value = lab.uWidth!.value;
          u.uSeed!.value = lab.uSeed!.value;
          u.uGlow!.value = lab.uGlow!.value;
        }
      },
      hud(_t, on) {
        return {
          tag: on ? "向きを乱数で変えた 4 分円" : "格子の線",
          lines: [
            on ? `flip = hash(cell + seed ${fmt.num(lab.uSeed!.value, 0)}) > 0.5` : "line = セルの縁までの距離",
            `cell 0.40 m · width ${fmt.num(lab.uWidth!.value, 2)} · 光 ${CYCLES} 区間 / ${LOOP}s`,
          ],
        };
      },
      select: [box],
      uniforms: [
        { key: "uWidth", label: "線の太さ", min: 0.02, max: 0.4, step: 0.01, value: 0.12, digits: 2, apply: (v) => (lab.uWidth!.value = v) },
        { key: "uSeed", label: "乱数の種", min: 0, max: 20, step: 1, value: 3, digits: 0, apply: (v) => (lab.uSeed!.value = v) },
        { key: "uGlow", label: "流れる光の明るさ", min: 0, max: 8, step: 0.1, value: 1.6, digits: 1, apply: (v) => (lab.uGlow!.value = v) },
      ],
    };
  },
};
export default demo;

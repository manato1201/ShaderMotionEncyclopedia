/* ボロノイ。台座の上の球と、床に置いた角丸の箱の表面に細胞の模様を出す。特徴点が回り、細胞がうごめく。
   比較の off は「値ノイズ(細胞の形がない)」、on は「ボロノイの距離(F2 − F1 の境目が光る)」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createVoronoiMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "voronoi-cells",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(S.track(createVoronoiMaterial({ a: "#e4dfd6", b: "#8d939b", edge: "#3fd8c7" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ped = S.props.pedestal(0.55, 0.45, "teal");
    const top = ped.userData.top as number;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 128, 96), mat);
    ball.position.set(-0.45, top + 0.5, 0);
    ball.castShadow = true;
    ped.position.x = -0.45;
    const boxGeo = new RoundedBoxGeometry(0.72, 0.72, 0.72, 6, 0.1);
    const box = new THREE.Mesh(boxGeo, mat);
    box.position.set(0.85, 0.36, 0.25);
    box.castShadow = box.receiveShadow = true;
    S.scene.add(ped, ball, box);

    S.camera.fov = 30;
    S.camera.position.set(0.5, 1.7, 4.4);
    S.target.set(0.15, 0.62, 0);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a; // 特徴点はループで 1 周回る
        u.uCells!.value = on ? 1 : 0;
        ball.rotation.y = a; // ループで 1 回転(頭と尻が一致)
        box.rotation.y = 0.5 - a;
      },
      hud(t, on) {
        return {
          tag: on ? "F2 − F1 の小さい所を境目にする" : "値ノイズ(格子の乱数を補間)",
          lines: [
            on ? `scale ${fmt.num(u.uScale!.value, 1)} · edge ${fmt.num(u.uEdgeWidth!.value, 3)} · jitter ${fmt.num(u.uJitter!.value)}` : `scale ${fmt.num(u.uScale!.value, 1)}`,
            `phase ${fmt.deg((((t / LOOP) * 360) % 360 + 360) % 360)} · 3×3×3 マスを探す`,
          ],
        };
      },
      select: [ball],
      uniforms: [
        { key: "uScale", label: "細胞の細かさ", min: 1, max: 8, step: 0.1, value: 3.2, digits: 1, apply: (v) => (u.uScale!.value = v) },
        { key: "uEdgeWidth", label: "境目の幅", min: 0.005, max: 0.3, step: 0.005, value: 0.05, digits: 3, apply: (v) => (u.uEdgeWidth!.value = v) },
        { key: "uJitter", label: "点の散らばり", min: 0, max: 1, step: 0.01, value: 0.8, digits: 2, apply: (v) => (u.uJitter!.value = v) },
      ],
    };
  },
};
export default demo;

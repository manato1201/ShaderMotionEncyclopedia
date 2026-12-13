/* 確率的アルファ(ハッシュで画素を間引く)。比較の off は「半透明で重ねる」、on は「ハッシュで画素を間引く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createStochasticAlphaHashMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "stochastic-alpha-hash",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 50, focus: new THREE.Vector3(0, 0.95, 0) });
    const mat = studio.bind(S.track(createStochasticAlphaHashMaterial({ base: "#8d939b", accent: "#9a8cff" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const group = new THREE.Group();
    for (const [x, c] of [[-0.95, "violet"], [0, "bone"], [0.95, "violet"]] as const) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.44, 64, 48), S.mat.plastic(c));
      ball.position.set(x, 0.95, -0.7);
      ball.castShadow = true;
      group.add(ball);
    }
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.35), mat);
    panel.position.set(0, 1.08, 0.42);
    const frameMat = S.mat.metal("graphite");
    for (const [w, h, x, y] of [[2.23, 0.05, 0, 1.78], [2.23, 0.05, 0, 0.38], [0.05, 1.45, -1.1, 1.08], [0.05, 1.45, 1.1, 1.08]] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), frameMat);
      bar.position.set(x, y, 0.42);
      group.add(bar);
    }
    group.add(panel);
    S.scene.add(group, S.props.mark(1.6, "violet"));
    S.camera.fov = 32;
    S.camera.position.set(0.3, 1.45, 4.9);
    S.target.set(0, 0.95, 0);
    const move = (t: number) => {
      const a = (t / 8) * TAU;
      group.rotation.y = Math.sin(a) * 0.2;
    };
    const select: THREE.Object3D[] = [];

    return {
      update(t, on) {
        move(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "ハッシュで画素を間引く" : "半透明で重ねる",
          lines: [
            `alpha 0.15→${fmt.num(u.uAlphaMax!.value, 2)} · cell ${fmt.num(u.uCellSize!.value, 0)}px`,
            `hash(画面座標) < alpha の画素だけ残す`,
          ],
        };
      },
      select,
      uniforms: [
        { key: "uAlphaMax", label: "右端の透明度", min: 0.3, max: 1, step: 0.01, value: 0.9, digits: 2, apply: (v) => (u.uAlphaMax!.value = v) },
        { key: "uCellSize", label: "ハッシュの画素単位", min: 1, max: 4, step: 1, value: 1, digits: 0, apply: (v) => (u.uCellSize!.value = v) },
      ],
    };
  },
};
export default demo;

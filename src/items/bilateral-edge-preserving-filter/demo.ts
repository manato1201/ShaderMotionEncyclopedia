/* エッジを残すぼかし。粒の粗い風景画を左右分割し、完全に同じ構図の左は処理前、右にぼかしを掛ける。
   比較の off は右が「輪郭までぼけて滲む」、on は右が「内側だけ滑らかで輪郭は残る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createBilateralMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "bilateral-edge-preserving-filter",
  still: 5.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = S.track(createBilateralMaterial());
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.69), mat);
    plate.position.y = 1.38;
    S.scene.add(plate);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(4.46, 2.85, 0.06),
      S.mat.matte("graphite"),
    );
    frame.position.set(0, 1.38, -0.05);
    S.scene.add(frame);

    S.camera.fov = 34;
    S.camera.position.set(0, 1.45, 4.55);
    S.target.set(0, 1.35, 0);

    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        // ぼかしの広がりをループで往復させ、効きの変化を見せる
        u.uRadius!.value = 3.0 + 2.2 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2));
        u.uOn!.value = on ? 1 : 0;
        u.uTime!.value = t;
      },
      hud(t, on) {
        return {
          tag: on ? "右: 内側だけ滑らかで輪郭は残る" : "右: 輪郭までぼけて滲む",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ぼかし半径 ${fmt.num(u.uRadius!.value, 1)}px`,
            on ? `左=処理前 · 色差の許容 ${fmt.num(u.uRange!.value)} · 境目は混ぜない` : "左=処理前 · 色を見ずに平均する",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uRange", label: "色差の許容", min: 0.03, max: 0.5, step: 0.01, value: 0.16, digits: 2, apply: (v) => (u.uRange!.value = v) },
      ],
    };
  },
};
export default demo;

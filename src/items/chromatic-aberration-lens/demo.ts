/* レンズの色収差。柱と発光球の実景を描画先へ描き、板で赤と青を放射状にずらす。
   比較の off は「色のにじまない輪郭」、on は「周辺の輪郭に色の縁」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createChromaticMaterial, createChromaticScene } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "chromatic-aberration-lens",
  still: 1.25,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const inner = createChromaticScene();
    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createChromaticMaterial(rt.texture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.125), mat);
    plate.position.y = 1.12;
    S.scene.add(plate);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(3.56, 2.28, 0.06),
      S.mat.matte("graphite"),
    );
    frame.position.set(0, 1.12, -0.05);
    S.scene.add(frame);

    S.camera.fov = 34;
    S.camera.position.set(0, 1.3, 4.7);
    S.target.set(0, 1.1, 0);
    let labAmount: number | null = null;
    // ラボ側の色収差と二重にならないよう初期値は 0
    return {
      lab: { ca: 0 },
      update(t, on) {
        inner.update(t);
        const ph = ((t / LOOP) % 1 + 1) % 1;
        u.uAmount!.value = labAmount ?? 0.009 + 0.005 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2));
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner.scene, inner.camera);
        S.renderer.setRenderTarget(prev);
      },
      hud(t, on) {
        const px = u.uAmount!.value * 1024;
        return {
          tag: on ? "周辺の輪郭に色の縁" : "色のにじまない輪郭",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `周辺のずれ ±${fmt.num(px, 1)}px · 中心は 0px` : "ずれ 0px",
          ],
        };
      },
      select: [plate],
      dispose: () => inner.dispose(),
      uniforms: [
        { key: "uAmount", label: "色ずれの強さ", min: 0, max: 0.03, step: 0.001, value: 0.012, digits: 3, apply: (v) => (labAmount = v) },
      ],
    };
  },
};
export default demo;

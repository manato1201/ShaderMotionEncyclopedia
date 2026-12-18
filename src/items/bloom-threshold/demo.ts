/* ブルーム(明るい所のにじみ)。夜の街を描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なし」、on は「明るい所だけぼかして足す」。 */
import * as THREE from "three";
import { pictureStage } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createBloomThresholdMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "bloom-threshold",
  still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 夜の街の窓と看板の絵を描画先へ描く
    const inner = pictureStage("night");
    S.track(inner.tex);
    const innerCam = inner.camera;

    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createBloomThresholdMaterial(rt.texture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), mat);
    plate.position.y = 1.05;
    S.scene.add(plate);

    S.camera.fov = 32;
    S.camera.position.set(0, 1.25, 4.4);
    S.target.set(0, 1.05, 0);

    return {
      update(t, on) {
        const a = (t / 6) * TAU; // 6 秒で 1 周(頭と尻で一致)
        inner.pan(a, 0.8);
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner.scene, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(t, on) {
        return {
          tag: on ? "窓と看板の光がにじむ" : "なし(光は点のまま)",
          lines: [
            `phase ${fmt.num((t / 6) * TAU)} rad`,
            `しきい値 ${fmt.num(u.uThreshold!.value)} · 強さ ${fmt.num(u.uStrength!.value)}`,
          ],
        };
      },
      select: [plate],
      dispose() {
        inner.dispose();
      },
      uniforms: [
        { key: "uThreshold", label: "しきい値", min: 0, max: 1, step: 0.01, value: 0.6, digits: 2, apply: (v) => (u.uThreshold!.value = v) },
        { key: "uStrength", label: "にじみの強さ", min: 0, max: 2, step: 0.05, value: 1.15, digits: 2, apply: (v) => (u.uStrength!.value = v) },
      ],
    };
  },
};
export default demo;

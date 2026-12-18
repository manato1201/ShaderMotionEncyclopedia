/* 周辺減光。明るい風景を描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なし」、on は「縁へ向かって暗く」。 */
import * as THREE from "three";
import { pictureStage } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createVignetteMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "vignette",
  still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 明るい高原の風景の絵を描画先へ描く
    const inner = pictureStage("valley");
    S.track(inner.tex);
    const innerCam = inner.camera;

    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createVignetteMaterial(rt.texture));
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
        inner.pan(a, 0.7);
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner.scene, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(t, on) {
        return {
          tag: on ? "明るい風景の四隅が暗く沈む" : "なし(四隅まで明るい)",
          lines: [
            `phase ${fmt.num((t / 6) * TAU)} rad`,
            `半径 ${fmt.num(u.uRadius!.value)} · 強さ ${fmt.num(u.uStrength!.value)}`,
          ],
        };
      },
      select: [plate],
      dispose() {
        inner.dispose();
      },
      uniforms: [
        { key: "uStrength", label: "暗さ", min: 0, max: 1, step: 0.01, value: 0.8, digits: 2, apply: (v) => (u.uStrength!.value = v) },
        { key: "uRadius", label: "半径", min: 0.2, max: 0.9, step: 0.01, value: 0.45, digits: 2, apply: (v) => (u.uRadius!.value = v) },
      ],
    };
  },
};
export default demo;

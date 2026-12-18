/* ポスタライズ(階調を減らす)。夕焼けの絵を描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なめらかな夕焼け」、on は「6 段階に切れた夕焼け」。 */
import * as THREE from "three";
import { pictureStage } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createPosterizeMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "posterize",
  still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 夕焼けの空と湖の絵を描画先へ描く
    const inner = pictureStage("dusk");
    S.track(inner.tex);
    const innerCam = inner.camera;

    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createPosterizeMaterial(rt.texture));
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
        inner.pan(a);
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner.scene, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(_t, on) {
        return {
          tag: on ? "夕焼けが6段階に切れる" : "なめらかな夕焼け",
          lines: [`steps ${fmt.num(u.uSteps!.value, 0)}`],
        };
      },
      select: [plate],
      dispose() {
        inner.dispose();
      },
      uniforms: [
        { key: "uSteps", label: "段数", min: 2, max: 16, step: 1, value: 6, digits: 0, apply: (v) => (u.uSteps!.value = v) },
      ],
    };
  },
};
export default demo;

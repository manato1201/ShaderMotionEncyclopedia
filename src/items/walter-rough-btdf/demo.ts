/* すりガラスのぼけた透過。窓の向こうの景色がぼけるかどうかを見る。
   比較の off は「透明で向こうがはっきり見える」、on は「粗さで像が溶ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createFrostedMaterial, createFrostedScene } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "walter-rough-btdf",
  still: 1.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.15, 0) });
    const inner = createFrostedScene();
    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createFrostedMaterial(rt.texture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), mat);
    plate.position.y = 1.15;
    S.scene.add(plate);
    // 窓枠(桟で 4 分割)
    const frameMat = S.mat.matte("graphite");
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.38, 2.18, 0.07), frameMat);
    frame.position.set(0, 1.15, -0.05);
    S.scene.add(frame);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.0, 0.04), frameMat);
    mullionV.position.set(0, 1.15, 0.03);
    S.scene.add(mullionV);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.04), frameMat);
    mullionH.position.set(0, 1.15, 0.03);
    S.scene.add(mullionH);

    S.camera.fov = 34;
    S.camera.position.set(0.35, 1.35, 4.7);
    S.target.set(0, 1.13, 0);

    let labRoughness: number | null = null;
    return {
      update(t, on) {
        inner.update(t);
        const ph = ((t / LOOP) % 1 + 1) % 1;
        u.uRoughness!.value = labRoughness ?? 0.45 + 0.4 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2));
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner.scene, inner.camera);
        S.renderer.setRenderTarget(prev);
      },
      hud(t, on) {
        return {
          tag: on ? "粗さで像が溶ける" : "透明で向こうがはっきり見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `ガラスの粗さ ${fmt.num(u.uRoughness!.value)}` : "粗さ 0(透明ガラス)",
          ],
        };
      },
      select: [plate],
      dispose: () => inner.dispose(),
      uniforms: [
        { key: "uRoughness", label: "ガラスの粗さ", min: 0, max: 1, step: 0.02, value: 0.65, digits: 2, apply: (v) => (labRoughness = v) },
      ],
    };
  },
};
export default demo;

/* ACESトーンマッピング。夕景の実景を描画先へ描き、板でクランプと ACES を切り替える。
   比較の off は「明部が硬く白飛びする」、on は「肩で滑らかに白へ抜ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createAcesMaterial, createAcesScene, exposureAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "aces-tonemapping",
  still: 0.9,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.05, 0) });
    const inner = createAcesScene();
    // HDR のまま受ける(明部の階調を板のシェーダーまで残す)
    const rt = S.track(
      new THREE.WebGLRenderTarget(1024, 640, { type: THREE.HalfFloatType }),
    );
    const mat = S.track(createAcesMaterial(rt.texture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    // 額縁は付けず、夕景そのものを画面いっぱいに見せる(ポスターでも実景として読める)
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.375), mat);
    plate.position.y = 1.12;
    S.scene.add(plate);

    S.camera.fov = 34;
    S.camera.position.set(0, 1.2, 4.55);
    S.target.set(0, 1.12, 0);

    return {
      update(t, on) {
        inner.update(t);
        u.uExposure!.value = exposureAt(t);
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner.scene, inner.camera);
        S.renderer.setRenderTarget(prev);
      },
      hud(t, on) {
        const ev = Math.log2(exposureAt(t) / 1.55);
        return {
          tag: on ? "肩で滑らかに白へ抜ける" : "明部が硬く白飛びする",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 露出 ${ev >= 0 ? "+" : ""}${fmt.num(ev)} EV`,
            on ? "太陽の周りと発光球の階調が残る" : "太陽も色も平らな白に潰れる",
          ],
        };
      },
      select: [plate],
      dispose: () => inner.dispose(),
    };
  },
};
export default demo;

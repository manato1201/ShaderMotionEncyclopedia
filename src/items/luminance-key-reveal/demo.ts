/* 明るい所から現れる出現。月夜の湖の絵を板に映し、月・灯籠・水面の反射・霧と山・
   松の影の順に浮かぶかを見る。
   比較の off は「全体が一様に現れる」、on は「明るい所から順に現れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createLuminanceMaterial } from "./three";
import { paintMoonlitLake } from "../../kit/painting";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "luminance-key-reveal",
  still: 2.6, // 出現約57%。月・灯籠・反射と霧が現れ、松と葦はまだ闇の中
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.2, focus: new THREE.Vector3(0, 1.6, 0) });
    const picture = S.track(new THREE.CanvasTexture(paintMoonlitLake()));
    picture.colorSpace = THREE.SRGBColorSpace;
    picture.anisotropy = 8;
    const mat = S.track(createLuminanceMaterial(picture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 3.31), mat);
    plate.position.y = 1.72;
    S.scene.add(plate);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(5.46, 3.47, 0.06),
      S.mat.matte("graphite"),
    );
    frame.position.set(0, 1.72, -0.05);
    S.scene.add(frame);

    S.camera.fov = 36;
    S.camera.position.set(0, 1.75, 5.45);
    S.target.set(0, 1.68, 0);

    const smooth = (a: number, b: number, x: number): number => {
      const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return v * v * (3 - 2 * v);
    };
    let progress = 0;
    return {
      update(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        progress = smooth(0.03, 0.45, ph) * (1 - smooth(0.65, 0.98, ph));
        u.uProgress!.value = progress;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        const threshold = 1.05 - 1.1 * progress;
        return {
          tag: on ? "明るい所から順に現れる" : "全体が一様に現れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 出現 ${fmt.pct(progress)}`,
            on ? `輝度のしきい値 ${fmt.num(Math.max(threshold, 0))}` : "輝度を見ない",
          ],
        };
      },
      select: [plate],
    };
  },
};
export default demo;

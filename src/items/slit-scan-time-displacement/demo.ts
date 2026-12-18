/* スリットスキャン。走る車が引き伸ばされて写るかどうかを見る。
   比較の off は「全行が同じ時刻の映像」、on は「行ごとに過去がずれる映像」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createSlitScanMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "slit-scan-time-displacement",
  still: 2.5,   // 車が中央を最速で横切り、帯ごとの段差が最大になる瞬間
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.2, focus: new THREE.Vector3(0, 1.1, 0) });
    const mat = S.track(createSlitScanMaterial());
    S.track(mat.uniforms.uBg!.value as THREE.Texture);
    S.track(mat.uniforms.uCar!.value as THREE.Texture);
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
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "水平8帯ごとに過去がずれて段差になる" : "全行が同じ時刻の映像",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `上から下までのずれ ${fmt.num(u.uDelay!.value)}s` : "ずれ 0s",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uDelay", label: "行ごとの時間のずれ", min: 0, max: 3, step: 0.05, value: 2.2, digits: 2, apply: (v) => (u.uDelay!.value = v) },
      ],
    };
  },
};
export default demo;

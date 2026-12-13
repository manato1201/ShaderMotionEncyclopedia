/* 波打つバーの列。21 本のバーが隣と 36° ずつ位相をずらして伸び縮みし、
   山が左から右へ進んで見える。比較の off は位相差 0 で「そろって動く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { WAVE_BARS, applyWaveBars } from "./three";
import type { Demo } from "../../demos/types";

const BASE_Y = 0.12; // 台座の天面

const demo: Demo = {
  id: "wave-bars",
  still: 1,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 46,
      fogNear: 12,
      fogFar: 30,
      shadowExtent: 5,
      focus: new THREE.Vector3(0, 0.8, 0),
    });

    // 台座: 列の全幅 (21-1)·0.32 = 6.4 より少し長く
    const rail = S.props.block(7, BASE_Y, 0.62, S.mat.matte("graphite"));
    S.scene.add(rail);

    // バー(高さ 1・底 y=0)と、頭に載る発光の目印。目印の列が波の形をなぞる
    const bars: THREE.Object3D[] = [];
    const caps: THREE.Object3D[] = [];
    for (let i = 0; i < WAVE_BARS.count; i++) {
      const bar = S.props.block(0.2, 1, 0.2, S.mat.ceramic("bone"));
      const cap = S.props.block(0.24, 0.045, 0.24, S.mat.glow("teal", 2.2));
      bars.push(bar);
      caps.push(cap);
      S.scene.add(bar, cap);
    }

    S.camera.position.set(1.9, 2.5, 7.8);
    S.camera.fov = 40;
    S.target.set(0, 0.95, 0);
    applyWaveBars(bars, caps, WAVE_BARS, 1, true, BASE_Y);

    return {
      update(t, on) {
        applyWaveBars(bars, caps, WAVE_BARS, t, on, BASE_Y);
      },
      hud(t, on) {
        const stepDeg = on ? (WAVE_BARS.phaseStep * 180) / Math.PI : 0;
        // 山の速さ: 位相が 1 周する loop 秒で波長 10 本分進む
        const crest = on
          ? `${fmt.num((Math.PI * 2) / WAVE_BARS.phaseStep / WAVE_BARS.loop, 1)} 本/s`
          : "進まない";
        return {
          tag: on ? "位相をずらして波に" : "そろって動く(位相差なし)",
          lines: [
            `位相差 ${fmt.deg(stepDeg)}/本 · 周期 ${fmt.sec(WAVE_BARS.loop)}`,
            `山の速さ ${crest} · t ${fmt.sec(((t % WAVE_BARS.loop) + WAVE_BARS.loop) % WAVE_BARS.loop)}`,
          ],
        };
      },
      select: [bars[10]!],
      backstage: {
        position: new THREE.Vector3(-7.5, 5.5, 7),
        target: new THREE.Vector3(0, 0.8, 0),
      },
    };
  },
};
export default demo;

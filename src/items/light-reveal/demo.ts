/* 暗転から明かりがつく。台座の上のマネキンを、環境光 → キーライト → 逆光の順に起こす。
   off は全部の灯が同時に上がる。どちらも 7〜7.8s で暗転に戻る(8s)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { STAGE } from "../../kit/theme";
import { applyLevels, lightLevels, type LightCues, type Rig } from "./three";
import type { Demo } from "../../demos/types";

const ON: LightCues = {
  ambient: { from: 0.6, to: 1.6 },
  key: { from: 2.2, to: 3.2 },
  rim: { from: 3.8, to: 4.6 },
  out: { from: 7.0, to: 7.8 },
};
const OFF: LightCues = {
  ambient: { from: 0.6, to: 1.6 },
  key: { from: 0.6, to: 1.6 },
  rim: { from: 0.6, to: 1.6 },
  out: { from: 7.0, to: 7.8 },
};

const demo: Demo = {
  id: "light-reveal",
  still: 5.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -50, keyElevation: 38, rim: 1.2, focus: new THREE.Vector3(0, 0.6, 0) });
    const ped = S.props.pedestal(0.7, 0.45, "coral");
    S.scene.add(ped);
    const fig = S.props.figure("bone");
    fig.position.y = ped.userData.top as number;
    fig.rotation.y = -0.4;
    S.scene.add(fig);

    const rig: Rig = {
      hemi: studio.hemi,
      key: studio.key,
      rim: studio.rim,
      base: { hemi: studio.hemi.intensity, key: studio.key.color.clone(), rim: studio.rim.intensity * 2.2 },
    };
    const poolColor = studio.pool.color.clone();
    const env0 = S.scene.environmentIntensity;
    // 暗転でも背景はわずかに残す(真っ黒にしない)
    const dark = new THREE.Color("#16181c"), lit = new THREE.Color(STAGE.background);
    const bg = S.scene.background as THREE.Color;
    const fog = S.scene.fog as THREE.Fog;

    S.camera.fov = 34;
    S.camera.position.set(1.6, 1.7, 4.4);
    S.target.set(0, 1.25, 0);

    return {
      update(t, on) {
        const lv = lightLevels(on ? ON : OFF, t);
        applyLevels(rig, lv);
        studio.pool.color.copy(poolColor).multiplyScalar(lv.key);
        S.scene.environmentIntensity = env0 * lv.ambient;
        bg.copy(dark).lerp(lit, lv.ambient);
        fog.color.copy(bg);
      },
      hud(t, on) {
        const lv = lightLevels(on ? ON : OFF, t);
        return {
          tag: on ? "環境光 → キー → 逆光の順に起こす" : "全部の灯を一度に上げる",
          lines: [`環境光 ${fmt.pct(lv.ambient)} · キー ${fmt.pct(lv.key)} · 逆光 ${fmt.pct(lv.rim)}`],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-4.5, 3.4, 3.8), target: new THREE.Vector3(0, 1, 0) },
    };
  },
};
export default demo;

/* 雲の影側が真っ暗にならない多重散乱(Three.js)
   夕日の当たる体積雲(kit/clouds)。on では散乱次数のオクターブ近似
   (次数ごとに減衰を緩め、位相を等方へ寄せる)で光の回り込みを足し、
   厚い部分と影側を持ち上げる。off は単一散乱だけで影側が潰れる。 */
import { createCloudScene, type CloudScene } from "../../kit/clouds";

export const LOOP = 4;
/** 多重散乱のオクターブ数(on のとき) */
export const OCTAVES = 3;

export type CloudSceneMulti = CloudScene;

export function createMultipleScatteringCloud(): CloudSceneMulti {
  return createCloudScene({
    loop: LOOP,
    sunDir: [-0.72, 0.30, -0.62],
    skyZenith: "#35406e",
    skyHorizon: "#e8a06a",
    sunColor: "#ffb37a",
    ambient: "#8d7fb8",
    ambientStrength: 0.30,
    sunStrength: 1.0,
    cloudCenter: [0.2, 3.3, -4.4],
    cloudRadii: [3.6, 1.7, 2.0],
    cloudCenter2: [2.5, 4.2, -5.2],
    cloudRadii2: [1.9, 1.05, 1.3],
    coverage: 0.36,
    density: 2.4,
    noiseScale: 0.66,
    windRadius: 0.36,
    gOn: 0.6,
    gOff: 0.6,
    technique: "multi",
    haloOn: 0.6,
    haloOff: 0.6,
    multiBase: 0,
    tauScale: 1.7,
    groundShadow: 0.5,
    hazeDensity: 0.010,
    cirrus: 0.15,
    terrain: {
      amp: 2.6, scale: 0.06, seed: [5.5, 11.2], base: -0.7,
      valleyDepth: 0, valleyWidth: 6, snowLine: 99,
      low: "#3a4633", high: "#7d8a58", rock: "#5d5348",
    },
    boxMin: [-4.8, 1.2, -7.2],
    boxMax: [5.2, 6.0, -1.8],
  });
}

/* 雲海(Three.js)
   谷を埋める雲の層を体積レイマーチング(kit/clouds)で描く。
   上面は 3D ノイズで起伏し、峰だけが島のように突き出る。
   ノイズは格子を折り返すタイル可能な形で、12 秒かけて 1 周期ぶん
   流れて頭の形に戻る。off は雲が消えて谷底まで見える。 */
import { createCloudScene, type CloudScene } from "../../kit/clouds";

export const LOOP = 12;
/** 1 ループで雲が流れる距離(ノイズのタイル周期 / スケール) */
export const FLOW_DISTANCE = 20;

export type CloudSeaScene = CloudScene;

export function createCloudSea(): CloudSeaScene {
  return createCloudScene({
    loop: LOOP,
    sunDir: [0.38, 0.16, -0.91],
    skyZenith: "#1a4c8c",
    skyHorizon: "#e8bd92",
    sunColor: "#ffd9a8",
    ambient: "#a8c2dd",
    ambientStrength: 0.38,
    sunStrength: 0.85,
    cloudCenter: [0, 1.1, -10],
    cloudRadii: [16, 1.6, 14],
    sea: true,
    seaTop: 2.1,
    seaBase: -0.2,
    coverage: 0.44,
    density: 1.35,
    noiseScale: 0.20,
    windRadius: 0,
    tilePeriod: 4,
    gOn: 0.62,
    gOff: 0.62,
    technique: "sea",
    haloOn: 0.65,
    haloOff: 0.65,
    multiBase: 0.32,
    tauScale: 1.1,
    groundShadow: 0.55,
    hazeDensity: 0.005,
    cirrus: 0.18,
    terrain: {
      amp: 7.0, scale: 0.05, seed: [7.3, 3.8], base: -1.4,
      valleyDepth: 2.2, valleyWidth: 7, snowLine: 3.2,
      low: "#33512f", high: "#5d7050", rock: "#4e463e",
    },
    boxMin: [-15, -0.4, -27],
    boxMax: [15, 3.6, 1.0],
  });
}

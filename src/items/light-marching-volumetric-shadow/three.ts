/* 雲塊の影(体積影)(Three.js)
   体積雲(kit/clouds)の各標本点から太陽へ光の行進をして光学的厚さ
   tau を積分し、透過率 exp(-tau) で雲の底と奥を暗く沈める。
   off は tau=0 で、内部まで一様に明るい。地面の雲影も連動する。 */
import { createCloudScene, type CloudScene } from "../../kit/clouds";

export const LOOP = 5;

/** 光学的厚さ tau から透過率 */
export function transmittance(tau: number, on: boolean): number {
  return on ? Math.exp(-tau) : 1;
}

/** 密度を返す関数を光の向きへ steps 段刻んで tau を積分する(ライトマーチング) */
export function lightMarchTau(
  densityAt: (x: number, y: number, z: number) => number,
  origin: [number, number, number],
  sunDir: [number, number, number],
  steps = 6,
  stepSize = 0.18,
): number {
  let tau = 0;
  for (let i = 1; i <= steps; i++) {
    tau += densityAt(
      origin[0] + sunDir[0] * stepSize * i,
      origin[1] + sunDir[1] * stepSize * i,
      origin[2] + sunDir[2] * stepSize * i,
    ) * stepSize;
  }
  return tau;
}

export type LightMarchingCloud = CloudScene;

export function createLightMarchingCloud(): LightMarchingCloud {
  return createCloudScene({
    loop: LOOP,
    sunDir: [0.45, 0.55, -0.70],
    skyZenith: "#2563a8",
    skyHorizon: "#b5d4ea",
    sunColor: "#fff1da",
    ambient: "#b4cfe8",
    ambientStrength: 0.42,
    sunStrength: 0.80,
    cloudCenter: [0, 3.4, -4.4],
    cloudRadii: [3.5, 1.6, 1.9],
    cloudCenter2: [-2.4, 4.3, -5.2],
    cloudRadii2: [1.8, 1.0, 1.2],
    coverage: 0.34,
    density: 2.1,
    noiseScale: 0.68,
    windRadius: 0.42,
    gOn: 0.55,
    gOff: 0.55,
    technique: "lightMarch",
    haloOn: 0.55,
    haloOff: 0.55,
    multiBase: 0.22,
    tauScale: 1.6,
    groundShadow: 0.75,
    hazeDensity: 0.006,
    cirrus: 0.10,
    terrain: {
      amp: 2.4, scale: 0.065, seed: [8.2, 2.9], base: -0.7,
      valleyDepth: 0, valleyWidth: 6, snowLine: 99,
      low: "#3f6d38", high: "#7aa657", rock: "#6f6355",
    },
    boxMin: [-5.0, 1.3, -7.0],
    boxMax: [4.6, 6.0, -1.8],
  });
}

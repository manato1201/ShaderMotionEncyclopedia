/* 青空と夕日(レイリー散乱)(Three.js)
   太陽の仰角が 1 ループで昼(+44 度)から夕(-8 度)へ往復する。
   on では散乱係数 beta が波長の 4 乗に反比例することから太陽光の
   透過率 exp(-beta × エアマス)を求め、空・雲・遠景のかすみの色を
   青から赤へ移す。off は太陽が沈んでも昼の色のまま変わらない。
   雲と山並みは体積レイマーチングとノイズ起伏(kit/clouds)。 */
import { createCloudScene, type CloudScene } from "../../kit/clouds";

export const LOOP = 8;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;

/** 太陽の仰角(度)。位相 0 で +44 度、半周期で -8 度 */
export function sunElevationDeg(t: number): number {
  return 18 + 26 * Math.cos(phase(t) * Math.PI * 2);
}

/** 青(440nm 付近)の透過率。HUD の数値表示用でシェーダーと同じ式 */
export function blueTransmittance(t: number, betaScale = 1): number {
  const sinEl = Math.sin((sunElevationDeg(t) * Math.PI) / 180);
  const airmass = 1 / (Math.max(sinEl, 0) + 0.12);
  return Math.exp(-2.44 * 0.14 * betaScale * airmass);
}

export type RayleighScene = CloudScene;

export function createRayleighScene(): RayleighScene {
  return createCloudScene({
    loop: LOOP,
    sunDir: [-0.5, 0.69, -0.74],
    sunSwing: { azimuthDeg: -24, elevCenterDeg: 18, elevAmpDeg: 26 },
    skyZenith: "#1d5da8",
    skyHorizon: "#a9cfe8",
    sunColor: "#fff2dc",
    ambient: "#b9cfe6",
    ambientStrength: 0.42,
    sunStrength: 0.95,
    cloudCenter: [1.8, 3.8, -9],
    cloudRadii: [5.2, 1.45, 2.2],
    cloudCenter2: [-3.4, 4.4, -11],
    cloudRadii2: [3.4, 1.0, 1.8],
    coverage: 0.40,
    density: 1.9,
    noiseScale: 0.5,
    windRadius: 0.5,
    gOn: 0.6,
    gOff: 0.6,
    technique: "rayleigh",
    haloOn: 0.55,
    haloOff: 0.55,
    multiBase: 0.28,
    tauScale: 1.4,
    groundShadow: 0.4,
    hazeDensity: 0.013,
    cirrus: 0.14,
    terrain: {
      amp: 4.6, scale: 0.05, seed: [9.6, 6.3], base: -1.0,
      valleyDepth: 1.8, valleyWidth: 8, snowLine: 3.6,
      low: "#3e6339", high: "#71855a", rock: "#5e554b",
    },
    boxMin: [-8, 1.8, -13.5],
    boxMax: [8, 6.0, -6.0],
  });
}

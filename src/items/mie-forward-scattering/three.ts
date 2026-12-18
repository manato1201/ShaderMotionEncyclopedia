/* 雲の白さと太陽の暈(ミー散乱)(Three.js)
   体積雲(kit/clouds)を太陽の手前に置き、Henyey-Greenstein 位相関数の
   前方散乱で雲の縁と太陽の暈を光らせる。off は g=0 の等方散乱で、
   暈が消えて雲も青灰色に沈む。 */
import { createCloudScene, phaseHG, type CloudScene } from "../../kit/clouds";

export const LOOP = 5;
/** 前方散乱の非対称パラメータ(on の値) */
export const G = 0.82;
export { phaseHG };
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;

export type MieForwardScattering = CloudScene;

export function createMieForwardScattering(): MieForwardScattering {
  return createCloudScene({
    loop: LOOP,
    sunDir: [0.36, 0.27, -0.89],
    skyZenith: "#1d5da8",
    skyHorizon: "#a9cfe8",
    sunColor: "#fff2dc",
    ambient: "#bcd6ee",
    ambientStrength: 0.48,
    sunStrength: 0.92,
    cloudCenter: [0.2, 3.35, -4.2],
    cloudRadii: [3.2, 1.55, 1.7],
    cloudCenter2: [-2.3, 4.25, -5.0],
    cloudRadii2: [1.85, 1.05, 1.25],
    coverage: 0.34,
    density: 2.2,
    noiseScale: 0.70,
    windRadius: 0.45,
    gOn: G,
    gOff: 0,
    technique: "mie",
    tintOff: "#7e93ad",
    haloOn: 0.8,
    haloOff: 0.12,
    multiBase: 0.30,
    tauScale: 1.4,
    groundShadow: 0.45,
    hazeDensity: 0.006,
    cirrus: 0.12,
    terrain: {
      amp: 2.7, scale: 0.07, seed: [3.1, 7.7], base: -0.7,
      valleyDepth: 0, valleyWidth: 6, snowLine: 99,
      low: "#3c6636", high: "#6f9c52", rock: "#6b6257",
    },
    boxMin: [-4.8, 1.2, -6.8],
    boxMax: [4.4, 5.7, -2.0],
  });
}

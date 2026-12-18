/* 雲の縁が暗くなるパウダー効果(Three.js)
   太陽を背にした体積雲(kit/clouds)。光が雲に入った直後の薄い縁では
   散乱して戻る光が少ないため、直接光に (1 - exp(-1.8 密度)) の
   パウダー項を掛けて縁を暗く落とす。中心は前方散乱で明るいまま。
   off はパウダー項なしで縁まで一様に明るい。 */
import { createCloudScene, type CloudScene } from "../../kit/clouds";

export const LOOP = 8;

export type PowderCloud = CloudScene;

export function createPowderCloud(): PowderCloud {
  return createCloudScene({
    loop: LOOP,
    sunDir: [-0.34, 0.34, -0.88],
    skyZenith: "#2a64a6",
    skyHorizon: "#c3dcee",
    sunColor: "#fff0d4",
    ambient: "#a9c4de",
    ambientStrength: 0.40,
    sunStrength: 1.0,
    cloudCenter: [0.35, 3.35, -4.5],
    cloudRadii: [3.4, 1.65, 1.85],
    cloudCenter2: [-2.2, 4.3, -5.3],
    cloudRadii2: [1.8, 1.0, 1.25],
    coverage: 0.34,
    density: 2.3,
    noiseScale: 0.72,
    windRadius: 0.5,
    gOn: 0.78,
    gOff: 0.78,
    technique: "powder",
    haloOn: 0.7,
    haloOff: 0.7,
    multiBase: 0.25,
    tauScale: 1.3,
    groundShadow: 0.5,
    hazeDensity: 0.006,
    cirrus: 0.10,
    terrain: {
      amp: 2.5, scale: 0.065, seed: [12.4, 4.1], base: -0.7,
      valleyDepth: 0, valleyWidth: 6, snowLine: 99,
      low: "#406b39", high: "#7cab5c", rock: "#6a6055",
    },
    boxMin: [-4.8, 1.3, -7.2],
    boxMax: [4.6, 6.0, -2.0],
  });
}

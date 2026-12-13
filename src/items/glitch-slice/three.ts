// 横ずれのグリッチ登場(Three.js)
// GLSL は shaders/glitch-slice.glsl をそのまま読み込む。uTime とずれの強さ uAmp を渡す。
import * as THREE from "three";
import source from "../../../shaders/glitch-slice.glsl?raw";
import { splitStages } from "../../kit/glsl";

const BASE = "#e4dfd6";
const ACCENT = "#ff6f61";

/** ずれの基本の最大量(まれな帯は 2.2 倍で最大 0.198) */
export const GLITCH_AMP = 0.09;

export function createGlitchSliceMaterial(
  opts: { base?: THREE.ColorRepresentation; accent?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: 0 },
      uBand: { value: 0.0958 },
      uBaseColor: { value: new THREE.Color(opts.base ?? BASE) },
      uAccentColor: { value: new THREE.Color(opts.accent ?? ACCENT) },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

/** ずれの強さ 0..1。登場(0〜1.8s)で収まり、退場(4.2〜6s)で強くなる。頭と尻で一致する */
export function glitchEnvelope(t: number): number {
  const s = (a: number, b: number, x: number) => {
    const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const x = ((t % 6) + 6) % 6;
  return Math.min(1, Math.max(0, 1 - s(0.2, 1.8, x) + s(4.2, 5.8, x)));
}

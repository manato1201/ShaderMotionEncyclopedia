// ピクセル化して消える(Three.js)
// GLSL は shaders/pixel-dissolve.glsl をそのまま読み込む。uProgress を時間で動かす。
import * as THREE from "three";
import source from "../../../shaders/pixel-dissolve.glsl?raw";
import { splitStages } from "../../kit/glsl";

const BASE = "#e4dfd6";
const ACCENT = "#3fd8c7";

export function createPixelDissolveMaterial(
  opts: { base?: THREE.ColorRepresentation; accent?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    uniforms: {
      uProgress: { value: 0 },
      uCell: { value: 0.09 },
      uFade: { value: 0 },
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

/** 時間 t(秒)→ 進み具合。ある(0.8s)→ 変わる(2s)→ 変わり切る(0.8s)→ 戻る(1.8s)→ ある(0.6s)= 6 秒で 1 周 */
export function progressAt(t: number): number {
  const s = (a: number, b: number, x: number) => {
    const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.6 ? s(0.8, 2.8, x) : 1 - s(3.6, 5.4, x);
}

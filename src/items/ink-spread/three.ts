// ink-spread(Three.js)
// GLSL は shaders/ink-spread.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/ink-spread.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createInkSpreadMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uProgress: { value: 0 },
      uNoiseAmp: { value: 0.35 },
      uNoiseScale: { value: 3 },
      uWetWidth: { value: 0.07 },
      uTime: { value: 0 },
      uSeedDir: { value: new THREE.Vector3(-0.78, 0.45, 0.43).normalize() },
      uInkColor: { value: new THREE.Color("#232a5e") },
      uWetColor: { value: new THREE.Color("#6f7fe8") },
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

/** 時間 t(秒)→ 進み具合。待つ 0.6s → 進む 2.4s → 待つ 0.9s → 戻る 1.8s → 待つ 0.3s = 6 秒で 1 周 */
export function inkProgress(t: number): number {
  const s = (x0: number, x1: number, x: number) => {
    const u = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    return u * u * (3 - 2 * u);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.9 ? s(0.6, 3.0, x) : 1 - s(3.9, 5.7, x);
}

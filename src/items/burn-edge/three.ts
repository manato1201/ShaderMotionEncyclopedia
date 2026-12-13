// burn-edge(Three.js)
// GLSL は shaders/burn-edge.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/burn-edge.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createBurnEdgeMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uProgress: { value: 0 },
      uEdgeWidth: { value: 0.06 },
      uCharWidth: { value: 0.16 },
      uNoiseScale: { value: 2.2 },
      uGlow: { value: 6 },
      uFade: { value: 0 },
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#d8c9a8") },
      uEmberColor: { value: new THREE.Color("#ff4a1a") },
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

/** 時間 t(秒)→ 進み具合。待つ 0.7s → 進む 2.2s → 待つ 0.9s → 戻る 1.8s → 待つ 0.4s = 6 秒で 1 周 */
export function burnProgress(t: number): number {
  const s = (x0: number, x1: number, x: number) => {
    const u = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    return u * u * (3 - 2 * u);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.8000000000000003 ? s(0.7, 2.9000000000000004, x) : 1 - s(3.8000000000000003, 5.6000000000000005, x);
}

// 錆(Three.js)
// GLSL は shaders/rust-patina.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 鋼板の板(2.2 × 1.5)に貼る。uOn を 0 にするときれいな鋼板になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/rust-patina.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数(項目の loop と同じ) */
export const RUST_LOOP = 6;

export function createRustPatinaMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
      uRust: { value: 0.65 },
      uStreak: { value: 0.7 },
      uSteelColor: { value: new THREE.Color("#8d939b") },
      // 光と霧(舞台に合わせて差し替える)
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

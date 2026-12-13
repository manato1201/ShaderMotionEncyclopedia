// WaterCaustics(Three.js)
// 水底の板に貼る素材を返す。uTime は秒で渡す。
// GLSL は shaders/water-caustics.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/water-caustics.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createWaterCausticsMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: 11 },
      uGain: { value: 0.32 },
      uOn: { value: 1 },
      uLoop: { value: 6 },
      uBaseColor: { value: new THREE.Color("#2e6f79") },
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

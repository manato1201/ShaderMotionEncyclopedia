// FireFlicker(Three.js)
// 縦の板に貼る素材を返す。uTime は秒で渡す。輪郭の外は discard で捨てる。
// GLSL は shaders/fire-flicker.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/fire-flicker.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createFireFlickerMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uRise: { value: 1.6 },
      uSway: { value: 0.35 },
      uOn: { value: 1 },
      uLoop: { value: 6 },
      // 霧(舞台に合わせて差し替える。炎は自ら光るので光の uniform は使わない)
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

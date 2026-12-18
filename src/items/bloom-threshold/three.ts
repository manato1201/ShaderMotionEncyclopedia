// ブルーム(明るい所のにじみ)(Three.js)
// 板に貼る素材を返す。GLSL は shaders/bloom-threshold.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/bloom-threshold.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createBloomThresholdMaterial(
  sceneTexture: THREE.Texture,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: sceneTexture },
      uPhase: { value: 0 },
      uThreshold: { value: 0.6 },
      uRadius: { value: 0.016 },
      uStrength: { value: 1.15 },
      uOn: { value: 1 },
    },
  });
}

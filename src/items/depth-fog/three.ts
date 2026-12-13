// DepthFog(Three.js)
// 描き終えた画面の色と深度をテクスチャとして受け取り、霧を掛ける素材を返す。
// GLSL は shaders/depth-fog.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/depth-fog.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createDepthFogMaterial(
  sceneTexture: THREE.Texture,
  depthTexture: THREE.Texture,
  near: number,
  far: number,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: sceneTexture },
      tDepth: { value: depthTexture },
      uNear: { value: near },
      uFar: { value: far },
      uDensity: { value: 0.10 },
      uFogColor: { value: new THREE.Color("#8fa5ba") },
      uOn: { value: 1 },
    },
  });
}

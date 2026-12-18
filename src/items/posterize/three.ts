// Posterize(Three.js)
// 描き終えた画面をテクスチャとして受け取り、階調を段へ丸める素材を返す。
// GLSL は shaders/posterize.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/posterize.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createPosterizeMaterial(
  sceneTexture: THREE.Texture,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: sceneTexture },
      uSteps: { value: 6 },
      uOn: { value: 1 },
    },
  });
}

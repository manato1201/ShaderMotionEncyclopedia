// 周辺減光(Three.js)
// 板に貼る素材を返す。GLSL は shaders/vignette.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/vignette.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createVignetteMaterial(
  sceneTexture: THREE.Texture,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: sceneTexture },
      uPhase: { value: 0 },
      uRadius: { value: 0.55 },
      uSoft: { value: 0.45 },
      uStrength: { value: 0.65 },
      uOn: { value: 1 },
    },
  });
}

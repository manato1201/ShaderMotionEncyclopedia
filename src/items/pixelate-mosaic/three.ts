// モザイク(ピクセル化)(Three.js)
// 板に貼る素材を返す。GLSL は shaders/pixelate-mosaic.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/pixelate-mosaic.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createPixelateMosaicMaterial(
  sceneTexture: THREE.Texture,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: sceneTexture },
      uPhase: { value: 0 },
      uCells: { value: 56 },
      uOn: { value: 1 },
    },
  });
}

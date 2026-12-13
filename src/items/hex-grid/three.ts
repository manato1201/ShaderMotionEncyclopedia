// 六角格子(Three.js)
// 板に貼る素材を返す。GLSL は shaders/hex-grid.glsl をそのまま読み込み、見出しで 2 段に分けて渡す。
import * as THREE from "three";
import source from "../../../shaders/hex-grid.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createHexGridMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uPhase: { value: 0 },
      uCells: { value: 16 },
      uOn: { value: 1 },
    },
  });
}

// トゥーン水(Three.js)
// 水面の板に GLSL タブのシェーダーを掛ける。岩と杭の位置はシェーダー側に
// 定数として書き、距離の帯で泡の輪を作る。
import * as THREE from "three";
import source from "../../../shaders/toon-water.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const LOOP = 8;

export function createMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uSteps: { value: 4 },
    },
  });
}

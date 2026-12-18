// 2Dメタボール(Three.js)
// 水槽の板に GLSL タブのシェーダーを掛ける。絵のテクスチャは使わず、場の計算だけで描く。
import * as THREE from "three";
import source from "../../../shaders/metaballs-2d.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const LOOP = 10;

export function createMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uThreshold: { value: 1 },
    },
  });
}

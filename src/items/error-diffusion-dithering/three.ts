/* 誤差拡散ディザ(Three.js)
   GLSL版(shaders/error-diffusion-dithering.glsl)の計算を板に貼る最小構成。
   uniformはuTime・uLoop・uOnと技法のパラメータだけ。 */
import * as THREE from "three";
import source from "../../../shaders/error-diffusion-dithering.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const ERRORDIFFUSIONDITHERING_LOOP = 6;

export function createErrorDiffusionDitheringMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
      uThreshold: { value: 0.5 }, // 二値化のしきい値
    },
  });
}

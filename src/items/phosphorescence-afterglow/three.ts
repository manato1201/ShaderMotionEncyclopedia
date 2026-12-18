/* 蓄光(消灯後の残光)(Three.js)
   GLSL版(shaders/phosphorescence-afterglow.glsl)の計算を板に貼る最小構成。
   uniformはuTime・uLoop・uOnと技法のパラメータだけ。 */
import * as THREE from "three";
import source from "../../../shaders/phosphorescence-afterglow.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const PHOSPHORESCENCEAFTERGLOW_LOOP = 4;

export function createPhosphorescenceAfterglowMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uTau: { value: 1.05 }, // 残光の時定数(秒)
    },
  });
}

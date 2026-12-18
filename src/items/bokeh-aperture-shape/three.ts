/* ボケの絞り形状(Three.js)
   GLSL版(shaders/bokeh-aperture-shape.glsl)の計算を板に貼る最小構成。
   uniformはuTime・uLoop・uOnと技法のパラメータだけ。 */
import * as THREE from "three";
import source from "../../../shaders/bokeh-aperture-shape.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const BOKEHAPERTURESHAPE_LOOP = 6;

export function createBokehApertureShapeMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
      uBlades: { value: 6 }, // 絞り羽根の枚数
    },
  });
}

/* 絵画調フィルタ(桑原)(Three.js)
   GLSL版(shaders/kuwahara-painterly-filter.glsl)の計算を板に貼る最小構成。
   uniformはuTime・uLoop・uOnと技法のパラメータだけ。 */
import * as THREE from "three";
import source from "../../../shaders/kuwahara-painterly-filter.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const KUWAHARAPAINTERLYFILTER_LOOP = 4;

export function createKuwaharaPainterlyFilterMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uRadius: { value: 0.04 }, // 象限の半径(UV)
    },
  });
}

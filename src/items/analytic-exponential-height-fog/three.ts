/* 高度霧(谷に溜まる霧)(Three.js)
   GLSL版(shaders/analytic-exponential-height-fog.glsl)の計算を板に貼る最小構成。
   uniformはuTime・uLoop・uOnと技法のパラメータだけ。 */
import * as THREE from "three";
import source from "../../../shaders/analytic-exponential-height-fog.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const ANALYTICEXPONENTIALHEIGHTFOG_LOOP = 5;

export function createAnalyticExponentialHeightFogMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 5 },
      uOn: { value: 1 },
      uScaleHeight: { value: 0.62 }, // 霧のスケールハイト
      uDensity: { value: 0.55 }, // 地表付近の霧密度
    },
  });
}

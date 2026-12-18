/* 表面を伝う出現(測地距離ディゾルブ)(Three.js)
   GLSL版(shaders/geodesic-surface-distance-reveal.glsl)の計算を板に貼る最小構成。
   uniformはuTime・uLoop・uOnと技法のパラメータだけ。 */
import * as THREE from "three";
import source from "../../../shaders/geodesic-surface-distance-reveal.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const GEODESICSURFACEDISTANCEREVEAL_LOOP = 6;

export function createGeodesicSurfaceDistanceRevealMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
      uFrontWidth: { value: 0.035 }, // 前線の光る帯の幅
    },
  });
}

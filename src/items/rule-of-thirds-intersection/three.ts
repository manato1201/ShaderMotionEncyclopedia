/* 三分割構図(交点に主役を置く)(Three.js)
   芯の計算: 主役を三分割の交点に置き地平線を下1/3に合わせる構図。
   GLSLタブ(shaders/rule-of-thirds-intersection.glsl)のソースをそのまま板に貼る最小再現。
   デモ本体(demo.ts)とは別物。 */
import * as THREE from "three";
import source from "../../../shaders/rule-of-thirds-intersection.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const RULEOFTHIRDSINTERSECTION_LOOP = 4;

export function createRuleOfThirdsIntersectionMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: RULEOFTHIRDSINTERSECTION_LOOP },
      uOn: { value: 1 },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

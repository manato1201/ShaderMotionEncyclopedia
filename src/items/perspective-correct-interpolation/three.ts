/* 透視補正補間(奥行きの歪みを消す)(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(3)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/perspective-correct-interpolation.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const PERSPECTIVECORRECTINTERPOLATION_LOOP = 5;

export function createPerspectiveCorrectInterpolationMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 5 },
      uOn: { value: 1 },
      uFreq: { value: 3 },
      uCycles: { value: 3 },
      uAmp: { value: 0.34 },
      uColorA: { value: new THREE.Color("#7209b7") },
      uColorB: { value: new THREE.Color("#f72585") },
      uColorC: { value: new THREE.Color("#4cc9f0") },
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

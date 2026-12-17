/* 多重散乱エネルギーの近似(Three.js)
   球の表面を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(3)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/multiple-scattering-energy-approximation.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const MULTIPLESCATTERINGENERGYAPPROXIMATION_LOOP = 4;

export function createMultipleScatteringEnergyApproximationMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uFreq: { value: 5 },
      uCycles: { value: 3 },
      uAmp: { value: 0.225 },
      uColorA: { value: new THREE.Color("#123a5c") },
      uColorB: { value: new THREE.Color("#2e86ab") },
      uColorC: { value: new THREE.Color("#a8dadc") },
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

/* 複屈折と二重像(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/birefringence-double-refraction.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const BIREFRINGENCEDOUBLEREFRACTION_LOOP = 4;

export function createBirefringenceDoubleRefractionMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uFreq: { value: 4 },
      uCycles: { value: 4 },
      uAmp: { value: 0.5 },
      uColorA: { value: new THREE.Color("#e2e8f0") },
      uColorB: { value: new THREE.Color("#94a3b8") },
      uColorC: { value: new THREE.Color("#0f172a") },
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

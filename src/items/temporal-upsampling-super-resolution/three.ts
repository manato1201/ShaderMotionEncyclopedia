/* 時間的アップサンプリングと超解像(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/temporal-upsampling-super-resolution.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const TEMPORALUPSAMPLINGSUPERRESOLUTION_LOOP = 6;

export function createTemporalUpsamplingSuperResolutionMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
      uFreq: { value: 8 },
      uCycles: { value: 4 },
      uAmp: { value: 0.47 },
      uColorA: { value: new THREE.Color("#10002b") },
      uColorB: { value: new THREE.Color("#9d4edd") },
      uColorC: { value: new THREE.Color("#e0aaff") },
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

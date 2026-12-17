/* 焦点距離と画角の関係(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/focal-length-field-of-view.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const FOCALLENGTHFIELDOFVIEW_LOOP = 10;

export function createFocalLengthFieldOfViewMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 10 },
      uOn: { value: 1 },
      uFreq: { value: 15 },
      uCycles: { value: 4 },
      uAmp: { value: 0.48 },
      uColorA: { value: new THREE.Color("#f4a261") },
      uColorB: { value: new THREE.Color("#264653") },
      uColorC: { value: new THREE.Color("#e9c46a") },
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

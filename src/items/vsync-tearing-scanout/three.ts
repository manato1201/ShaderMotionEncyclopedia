/* 垂直同期とティアリング(走査中の書き換え)(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/vsync-tearing-scanout.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const VSYNCTEARINGSCANOUT_LOOP = 4;

export function createVsyncTearingScanoutMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uFreq: { value: 9 },
      uCycles: { value: 4 },
      uAmp: { value: 0.55 },
      uColorA: { value: new THREE.Color("#9b5de5") },
      uColorB: { value: new THREE.Color("#00f5d4") },
      uColorC: { value: new THREE.Color("#fee440") },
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

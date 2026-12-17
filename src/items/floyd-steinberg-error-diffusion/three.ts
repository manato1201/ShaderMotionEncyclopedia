/* 誤差拡散ディザ(フロイド・スタインバーグ法)(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/floyd-steinberg-error-diffusion.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const FLOYDSTEINBERGERRORDIFFUSION_LOOP = 5;

export function createFloydSteinbergErrorDiffusionMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 5 },
      uOn: { value: 1 },
      uFreq: { value: 16 },
      uCycles: { value: 4 },
      uAmp: { value: 0.54 },
      uColorA: { value: new THREE.Color("#9d4edd") },
      uColorB: { value: new THREE.Color("#4cc9f0") },
      uColorC: { value: new THREE.Color("#f8f9fa") },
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

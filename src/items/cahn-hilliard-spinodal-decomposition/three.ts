/* スピノーダル分解(カーン・ヒリアード方程式)(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(4)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/cahn-hilliard-spinodal-decomposition.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const CAHNHILLIARDSPINODALDECOMPOSITION_LOOP = 8;

export function createCahnHilliardSpinodalDecompositionMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 8 },
      uOn: { value: 1 },
      uFreq: { value: 8 },
      uCycles: { value: 4 },
      uAmp: { value: 0.52 },
      uColorA: { value: new THREE.Color("#22223b") },
      uColorB: { value: new THREE.Color("#9a8c98") },
      uColorC: { value: new THREE.Color("#f2e9e4") },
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

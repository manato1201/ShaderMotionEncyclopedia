/* パーコレーション(連結の臨界)(Three.js)
   板の模様を時間 t と比較の on だけで決める。位相 ph = (t / loop) の小数部、
   時間の係数は整数周期(2)なのでループの頭と尻の絵が一致する。 */
import * as THREE from "three";
import source from "../../../shaders/percolation-connectivity-cluster.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const PERCOLATIONCONNECTIVITYCLUSTER_LOOP = 5;

export function createPercolationConnectivityClusterMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 5 },
      uOn: { value: 1 },
      uFreq: { value: 12 },
      uCycles: { value: 2 },
      uAmp: { value: 0.24 },
      uColorA: { value: new THREE.Color("#577590") },
      uColorB: { value: new THREE.Color("#f3ca40") },
      uColorC: { value: new THREE.Color("#f2f2f2") },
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

// オーロラのカーテン(Three.js)
// GLSL は shaders/aurora-curtain.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 板に貼り、uTime を進めると幕が揺れる。uAurora を 0 にすると星だけの暗い空になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/aurora-curtain.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const AURORA_LOOP = 8;

export function createAuroraCurtainMaterial(
  opts: {
    low?: THREE.ColorRepresentation;
    mid?: THREE.ColorRepresentation;
    high?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: AURORA_LOOP },
      uAurora: { value: 1 },
      uIntensity: { value: 1.6 },
      uRayFreq: { value: 140 },
      uWaveAmp: { value: 0.1 },
      uColorLow: { value: new THREE.Color(opts.low ?? "#26ff8c") },
      uColorMid: { value: new THREE.Color(opts.mid ?? "#3fd8c7") },
      uColorHigh: { value: new THREE.Color(opts.high ?? "#8a5cff") },
      // 光と霧(舞台に合わせて差し替える)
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

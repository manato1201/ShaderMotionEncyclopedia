// レーザービーム(Three.js)
// GLSL は shaders/laser-beam.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 細い円柱(CylinderGeometry)に貼る。加算合成・深度を書かない。uOn を 0 にすると消える(比較用)。
import * as THREE from "three";
import source from "../../../shaders/laser-beam.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数(項目の loop と同じ) */
export const LASER_LOOP = 4;

export function createLaserBeamMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uIntensity: { value: 2.2 },
      uBeamColor: { value: new THREE.Color("#ff3355") },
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

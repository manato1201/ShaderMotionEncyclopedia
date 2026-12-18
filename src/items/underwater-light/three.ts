// 水中の光(Three.js)
// GLSL は shaders/underwater-light.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// 背景の板に貼り、uTime を進めると光の柱と底の網目が揺れる。uOn を 0 にすると濁った青だけになる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/underwater-light.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const UNDERWATER_LOOP = 8;

export function createUnderwaterLightMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: UNDERWATER_LOOP },
      uOn: { value: 1 },
      uRayIntensity: { value: 1.1 },
      uCaustic: { value: 0.9 },
      uColorTop: { value: new THREE.Color("#2e8fa3") },
      uColorDeep: { value: new THREE.Color("#06384a") },
      // 光と霧(舞台に合わせて差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.01, 0.05, 0.07) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

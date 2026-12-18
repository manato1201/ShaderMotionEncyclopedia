// レイマーチング(Three.js)
// GLSL は shaders/ray-marching.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 球・箱・輪の距離関数を滑らかに合体させ、光線を進めて面を求め、勾配の法線と影のマーチで陰影をつける。
// uOn を 0 にすると「影のない平たい形」になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/ray-marching.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const RAY_MARCHING_LOOP = 10;

export function createRayMarchingMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: RAY_MARCHING_LOOP },
      uOn: { value: 1 },
      uStepCount: { value: 48 },
      uShadowSoft: { value: 0.6 },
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

// ブラックホール(Three.js)
// GLSL は shaders/black-hole.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 星空を中心へ引き込む歪み、回転する筋を持つ降着円盤(向こう側は上下の弧)、黒い円と縁の光の輪を重ねる。
// uOn を 0 にすると「ただの星空」になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/black-hole.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const BLACK_HOLE_LOOP = 10;

export function createBlackHoleMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: BLACK_HOLE_LOOP },
      uOn: { value: 1 },
      uDiskGlow: { value: 1.5 },
      uHoleRadius: { value: 0.16 },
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

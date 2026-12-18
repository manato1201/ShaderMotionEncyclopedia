// 石材の壁(Three.js)
// GLSL は shaders/stone-wall.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 段ごとにずらした石の並び、石ごとの色、目地、ノイズの凹凸陰影、ひび、下側の苔を重ね、光の帯を横切らせる。
// uOn を 0 にすると「平らなコンクリート壁」になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/stone-wall.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const STONE_WALL_LOOP = 8;

export function createStoneWallMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: STONE_WALL_LOOP },
      uOn: { value: 1 },
      uMossAmt: { value: 0.55 },
      uReliefAmt: { value: 0.8 },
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

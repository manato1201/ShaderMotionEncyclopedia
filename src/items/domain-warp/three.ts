// ドメインワープ(Three.js)
// GLSL は shaders/domain-warp.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 模様は物体の座標で取るので、同じ素材を形の違う物(球・板)に当てても、それぞれの表面に流れる筋が出る。
// 漂い uPhase を 0 → 2π と回すと、ノイズの座標が円を描いて 1 周で元に戻る(ループがつながる)。
import * as THREE from "three";
import source from "../../../shaders/domain-warp.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createDomainWarpMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uWarpOn: { value: 1 },
      uScale: { value: 1.3 },
      uWarp: { value: 2.0 },
      uDrift: { value: 0.6 },
      uPhase: { value: 0 },
      uLightColA: { value: new THREE.Color("#e4dfd6") },
      uDarkCol: { value: new THREE.Color("#2a2d33") },
      uVeinCol: { value: new THREE.Color("#9a8cff") },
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

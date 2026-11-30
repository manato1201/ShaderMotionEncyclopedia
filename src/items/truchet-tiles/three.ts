// トルシェのタイル(Three.js)
// GLSL は shaders/truchet-tiles.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 座標は物体の座標を面の向きで選ぶので、床の円板(メッシュの回転で寝かせる)にも箱にも同じ素材を当てられる。
// uFlow を 0 → 1 と動かすと、線の上の光が迷路に沿って 1 区間ぶん進む(整数回で 1 周させるとループがつながる)。
import * as THREE from "three";
import source from "../../../shaders/truchet-tiles.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createTruchetMaterial(opts: { cell?: number } = {}): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTruchetOn: { value: 1 },
      uCell: { value: opts.cell ?? 0.4 },
      uWidth: { value: 0.12 },
      uSeed: { value: 3 },
      uFlow: { value: 0 },
      uDashes: { value: 1 },
      uFloorColor: { value: new THREE.Color("#2a2d33") },
      uLineColor: { value: new THREE.Color("#e4dfd6") },
      uGlowColor: { value: new THREE.Color("#3fd8c7") },
      uGlow: { value: 1.6 },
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

// スポットライトの円錐(内角と外角)(Three.js)
// GLSL は shaders/spot-light-cone.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uOn が比較の切り替え(1 = 技法あり / 0 = なし)。光と霧の uniform は舞台側で差し替える。
import * as THREE from "three";
import source from "../../../shaders/spot-light-cone.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createSpotLightConeMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uBaseColor: { value: new THREE.Color(opts.base ?? "#d9d3c8") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#ffb056") },
      uInnerDeg: { value: 18.0 },
      uOuterDeg: { value: 32.0 },
      uIntensity: { value: 5.0 },
      uLightPos: { value: new THREE.Vector3(0, 2.6, 1.5) },
      uSpotTarget: { value: new THREE.Vector3(0, 0.95, -1.15) },
      uOn: { value: 1 },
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

/** 群れ(Group)の中のメッシュ全部に同じ素材を当てる */
export function applyMaterial(
  root: THREE.Object3D,
  material: THREE.Material,
): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) mesh.material = material;
  });
}

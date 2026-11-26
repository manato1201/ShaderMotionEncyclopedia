// フレネルのリム光(Three.js)
// GLSL は shaders/fresnel-rim.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 1 つの素材を複数のメッシュで共有すれば、uniform を 1 回変えるだけで全部の縁が変わる。
import * as THREE from "three";
import source from "../../../shaders/fresnel-rim.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createFresnelRimMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    rim?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uBaseColor: { value: new THREE.Color(opts.base ?? "#2a2d33") },
      uRimColor: { value: new THREE.Color(opts.rim ?? "#3fd8c7") },
      uRimPower: { value: 3 }, // 大きいほど縁が細い
      uRimStrength: { value: 1.6 },
      uRimShadowBias: { value: 0.6 }, // 1 で光の当たらない側だけ
      uRimOn: { value: 1 },
      // 光と霧(舞台に合わせて差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(1.4, 1.35, 1.3) },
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

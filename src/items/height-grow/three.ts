// 高さで伸びて現れる(Three.js)
// GLSL は shaders/height-grow.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 1 つの物が複数のメッシュでできているときは、メッシュごとに色だけ違う素材を作り、しきい値の uniform を共有する
// (共有した { value } を書き換えるだけで、物全体の切り口が揃って動く)。
import * as THREE from "three";
import source from "../../../shaders/height-grow.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 物 1 つぶんの共有の uniform(しきい値・進み具合・比較の切り替え) */
export type GrowShared = {
  uCut: THREE.IUniform<number>;
  uProgress: THREE.IUniform<number>;
  uFade: THREE.IUniform<number>;
  uBand: THREE.IUniform<number>;
  uGlow: THREE.IUniform<number>;
};

export function createGrowShared(): GrowShared {
  return {
    uCut: { value: 0 },
    uProgress: { value: 0 },
    uFade: { value: 0 },
    uBand: { value: 0.12 },
    uGlow: { value: 4 },
  };
}

export function createGrowMaterial(
  shared: GrowShared,
  base: THREE.ColorRepresentation,
  edge: THREE.ColorRepresentation = "#ffb056",
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide, // 切り口から内側(裏面)が見える
    transparent: true, // 比較用の「透明度で出す」でも同じ素材を使う
    uniforms: {
      ...shared,
      uBaseColor: { value: new THREE.Color(base) },
      uEdgeColor: { value: new THREE.Color(edge) },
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

/** 群れ(Group)の中のメッシュ全部を、元の色のまま「伸びて現れる」素材に置き換える。作った素材を返す */
export function applyGrow(
  root: THREE.Object3D,
  shared: GrowShared,
  edge?: THREE.ColorRepresentation,
): THREE.ShaderMaterial[] {
  const made: THREE.ShaderMaterial[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const old = mesh.material as THREE.MeshStandardMaterial;
    const m = createGrowMaterial(shared, old.color ?? "#8d939b", edge);
    mesh.material = m;
    mesh.castShadow = false; // 影の描画には切り口が入らないので、影は落とさない
    made.push(m);
  });
  return made;
}

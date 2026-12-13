// 格子変形(FFD)(Three.js)
// GLSL は shaders/lattice-ffd.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 変形は頂点シェーダーの deform 関数が担うので、形は変形の向きに細かく分けておく。
import * as THREE from "three";
import source from "../../../shaders/lattice-ffd.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createLatticeFfdMaterial(opts: {
  base?: THREE.ColorRepresentation;
  line?: THREE.ColorRepresentation;
} = {}): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uAmount: { value: 0 }, // 変形の進み具合(時間で動かす)
      uStrength: { value: 1.0 }, // 制御点の移動倍率
      uOn: { value: 1 }, // 比較用: 0 = off のやり方
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e4dfd6") },
      uLineColor: { value: new THREE.Color(opts.line ?? "#3fd8c7") },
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

/** 箱(1.4 の立方体、各辺 36 分割)。原点は中心。 */
export function lattice_ffdGeometry(): THREE.BufferGeometry {
  return new THREE.BoxGeometry(1.4, 1.4, 1.4, 36, 36, 36);
}

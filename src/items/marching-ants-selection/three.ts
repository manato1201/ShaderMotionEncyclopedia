// 選択範囲の破線(マーチングアンツ)(Three.js)
// 描き込んだ絵(Canvas)を板に映し、GLSL タブのシェーダーをそのまま掛ける。
// 絵は sRGB の値のまま読む(NoColorSpace)ので、シェーダーの計算は表示色で行い、
// 出力で pow(col, 2.2) して線形へ戻す。画面全体に掛けるなら全画面の板に同じ素材を当てる。
import * as THREE from "three";
import source from "../../../shaders/marching-ants-selection.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const LOOP = 6;

export function createMaterial(map: THREE.Texture): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uMap: { value: map },
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uDash: { value: 14 },
    },
  });
}

// ボロノイ(Three.js)
// GLSL は shaders/voronoi-cells.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uPhase(ラジアン)を時間で 0 → 2π と進めると、特徴点が回って細胞がうごめき、ループの頭と尻で同じ模様に戻る。
import * as THREE from "three";
import source from "../../../shaders/voronoi-cells.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createVoronoiMaterial(
  opts: {
    a?: THREE.ColorRepresentation;
    b?: THREE.ColorRepresentation;
    edge?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uScale: { value: 3.2 },
      uEdgeWidth: { value: 0.05 },
      uJitter: { value: 0.8 },
      uPhase: { value: 0 },
      uCells: { value: 1 },
      uCellA: { value: new THREE.Color(opts.a ?? "#e4dfd6") },
      uCellB: { value: new THREE.Color(opts.b ?? "#8d939b") },
      uEdgeColor: { value: new THREE.Color(opts.edge ?? "#3fd8c7") },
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

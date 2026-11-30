// トゥーンの段階陰影(Three.js)
// GLSL は shaders/toon-ramp.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 色だけが違う素材を何枚か作るときは、段の数などの uniform を同じ値にそろえる(setToonParams)。
import * as THREE from "three";
import source from "../../../shaders/toon-ramp.glsl?raw";
import { splitStages } from "../../kit/glsl";

export type ToonParams = {
  steps: number;
  edgeSoft: number;
  specSize: number;
  toon: number;
};

export function createToonMaterial(
  base: THREE.ColorRepresentation = "#e4dfd6",
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uBaseColor: { value: new THREE.Color(base) },
      uSteps: { value: 3 },
      uEdgeSoft: { value: 0.015 },
      uSpecSize: { value: 0.03 },
      uToon: { value: 1 },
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

/** 何枚かの素材の段の設定をそろえる(変えた所だけ渡す) */
export function setToonParams(
  materials: THREE.ShaderMaterial[],
  p: Partial<ToonParams>,
): void {
  for (const m of materials) {
    const u = m.uniforms;
    if (p.steps !== undefined) u.uSteps!.value = p.steps;
    if (p.edgeSoft !== undefined) u.uEdgeSoft!.value = p.edgeSoft;
    if (p.specSize !== undefined) u.uSpecSize!.value = p.specSize;
    if (p.toon !== undefined) u.uToon!.value = p.toon;
  }
}

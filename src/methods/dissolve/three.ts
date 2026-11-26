// ディゾルブ(Three.js)
// GLSL は shaders/dissolve.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 進み具合 uProgress を時間で動かすだけで、溶けて消える → 戻る、を繰り返せる。
import * as THREE from "three";
import source from "../../../shaders/dissolve.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createDissolveMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    edge?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide, // 溶けた穴から内側(裏面)が見える
    transparent: true, // 比較用の「透明度で消す」でも同じ素材を使う
    uniforms: {
      uProgress: { value: 0 },
      uEdgeWidth: { value: 0.08 },
      uNoiseScale: { value: 2.4 },
      uEdgeGlow: { value: 5 },
      uFade: { value: 0 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e4dfd6") },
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

/** 時間 t(秒)→ 進み具合。ある(0.8s)→ 溶ける(2s)→ ない(0.8s)→ 戻る(1.8s)→ ある(0.6s)= 6 秒で 1 周 */
export function dissolveProgress(t: number): number {
  const s = (a: number, b: number, x: number) => {
    const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.6 ? s(0.8, 2.8, x) : 1 - s(3.6, 5.4, x);
}

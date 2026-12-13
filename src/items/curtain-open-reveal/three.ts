// 幕が左右に開いて現れる(Three.js)
// GLSL は shaders/curtain-open-reveal.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 進み具合 uProgress を時間で動かすだけで、現れる → 戻る、を繰り返せる。
import * as THREE from "three";
import source from "../../../shaders/curtain-open-reveal.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createCurtainOpenRevealMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    edge?: THREE.ColorRepresentation;
    delay?: number;
    side?: number;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide, // 切り口や裏側が見える形でも破綻しないように
    transparent: true, // 比較用の透明度でも同じ素材を使う
    depthWrite: true,
    uniforms: {
      uProgress: { value: 0 },
      uParam: { value: 26 },
      uEdgeWidth: { value: 0.08 },
      uEdgeGlow: { value: 1.6 },
      uFade: { value: 0 },
      uDelay: { value: opts.delay ?? 0 },
      uSide: { value: opts.side ?? 1 },
      uPointSize: { value: 55 },
      uCenter: { value: new THREE.Vector3(0, 1.35, 0) },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#5b4a8a") },
      uEdgeColor: { value: new THREE.Color(opts.edge ?? "#ffb056") },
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

/** 時間 t(秒)→ 進み具合。ない(0.5s)→ 現れる(2.5s)→ ある(1s)→ 戻る(1.6s)→ ない = 6 秒で 1 周 */
export function revealProgress(t: number): number {
  const s = (a: number, b: number, x: number) => {
    const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.8 ? s(0.5, 3.0, x) : 1 - s(4.0, 5.6, x);
}

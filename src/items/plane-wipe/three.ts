// 平面で切るワイプ(Three.js)
// GLSL は shaders/plane-wipe.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 色の違う素材を何枚か作っても、平面の uniform(向き・位置・帯)は同じ物を共有する(1 回変えれば全部が同じ平面で切れる)。
import * as THREE from "three";
import source from "../../../shaders/plane-wipe.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 平面の uniform(素材どうしで共有する) */
export function createWipePlane(edge: THREE.ColorRepresentation = "#ffb056") {
  return {
    uPlaneN: { value: new THREE.Vector3(1, 0, 0) },
    uOffset: { value: 0 },
    uEdgeWidth: { value: 0.12 },
    uEdgeGlow: { value: 4 },
    uFade: { value: 0 },
    uProgress: { value: 1 },
    uEdgeColor: { value: new THREE.Color(edge) },
  };
}
export type WipePlane = ReturnType<typeof createWipePlane>;

export function createPlaneWipeMaterial(
  plane: WipePlane,
  base: THREE.ColorRepresentation,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide, // 切り口から内側(裏面)が見える
    transparent: true, // 比較用の「透明度で出す」でも同じ素材を使う
    uniforms: {
      ...plane, // 同じ IUniform を共有する
      uBaseColor: { value: new THREE.Color(base) },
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

/** 傾き(度)→ 平面の法線。x 方向へ進み、上へ傾け、少し奥へ振る */
export function planeNormal(tiltDeg: number, yawDeg = -14): THREE.Vector3 {
  const a = (tiltDeg * Math.PI) / 180,
    b = (yawDeg * Math.PI) / 180;
  return new THREE.Vector3(
    Math.cos(a) * Math.cos(b),
    Math.sin(a),
    Math.cos(a) * Math.sin(b),
  ).normalize();
}

/** 箱 box の全体を横切るように、進み具合 p(0..1)から平面の位置 d を出す(帯の幅ぶん外から始めて外で終わる) */
export function wipeOffset(
  box: THREE.Box3,
  n: THREE.Vector3,
  p: number,
  edge: number,
): number {
  let lo = Infinity,
    hi = -Infinity;
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Vector3(
      i & 1 ? box.max.x : box.min.x,
      i & 2 ? box.max.y : box.min.y,
      i & 4 ? box.max.z : box.min.z,
    );
    const d = c.dot(n);
    lo = Math.min(lo, d);
    hi = Math.max(hi, d);
  }
  return lo - edge + (hi - lo + 2 * edge) * p;
}

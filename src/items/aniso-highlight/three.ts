// 異方性の鏡面(Three.js)
// GLSL は shaders/aniso-highlight.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 筋の向き(接線)はシェーダーの中で Y 軸まわりの円周の向きとして作るので、形は Y 軸を中心に回した物(Lathe・円柱)にする。
// 接線を持つ形(髪の板など)に使うときは、頂点の tangent 属性を渡してその向きを使えばよい。
import * as THREE from "three";
import source from "../../../shaders/aniso-highlight.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createAnisoMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    spec?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uAnisoOn: { value: 1 },
      uShininess: { value: 150 },
      uSpecStrength: { value: 1.6 },
      uShift: { value: 0 },
      uHairline: { value: 0.5 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#6f767f") },
      uSpecColor: { value: new THREE.Color(opts.spec ?? "#ffe2bd") },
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

/** 面取りした円盤(Y 軸まわりに回した断面)。半径 r、厚み h。磨きの筋は同心円になる */
export function brushedDisc(r = 0.66, h = 0.06): THREE.LatheGeometry {
  const c = Math.min(0.03, h * 0.5);
  const profile: [number, number][] = [
    [0, 0],
    [r - c, 0],
    [r, c],
    [r, h - c],
    [r - c, h],
    [0, h],
  ];
  return new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    128,
  );
}

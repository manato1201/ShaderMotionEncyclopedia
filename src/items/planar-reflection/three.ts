// 平面反射(床に映る天井の光)(Three.js)
// GLSL は shaders/planar-reflection.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 反射した光線と天井平面(y=2.3)の交点で天井テクスチャを引く簡略化。物同士の映り込みは扱わない。
import * as THREE from "three";
import source from "../../../shaders/planar-reflection.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 天井の絵(暗い面に光の帯)。平面反射で引く一枚の平面として使う */
export function makeCeilingTexture(accent = "#ffb056"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  g.fillStyle = "#101216";
  g.fillRect(0, 0, c.width, c.height);
  const bars: [number, string][] = [[60, accent], [150, "#e4dfd6"], [240, accent]];
  for (const [y, col] of bars) {
    g.fillStyle = col;
    g.fillRect(46, y, c.width - 92, 42);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createPlanarReflectionMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
    texture?: THREE.CanvasTexture;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uReflection: { value: 0.85 },
      uRipple: { value: 0.004 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#2b3038") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#ffb056") },
      uCeiling: { value: opts.texture ?? null },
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

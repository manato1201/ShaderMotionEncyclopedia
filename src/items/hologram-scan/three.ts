// ホログラム(Three.js)
// GLSL は shaders/hologram-scan.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// ホログラムは加算で重ね、深度を書かない(重なった部分が明るく足される)。setHologram で不透明の絵と切り替える。
import * as THREE from "three";
import source from "../../../shaders/hologram-scan.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createHologramMaterial(
  opts: {
    holo?: THREE.ColorRepresentation;
    base?: THREE.ColorRepresentation;
    loop?: number;
    height?: [number, number];
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  const m = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uHolo: { value: 1 },
      uLoop: { value: opts.loop ?? 6 },
      uLineDensity: { value: 48 },
      uFresnelPower: { value: 2.2 },
      uFlicker: { value: 0.35 },
      uHeight: { value: new THREE.Vector2(...(opts.height ?? [0, 2])) },
      uHoloColor: { value: new THREE.Color(opts.holo ?? "#9a8cff") },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e4dfd6") },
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
  setHologram(m, true);
  return m;
}

/** ホログラム(加算・深度を書かない・両面)と不透明の絵を切り替える */
export function setHologram(m: THREE.ShaderMaterial, on: boolean): void {
  m.uniforms.uHolo!.value = on ? 1 : 0;
  m.transparent = on;
  m.depthWrite = !on;
  m.blending = on ? THREE.AdditiveBlending : THREE.NormalBlending;
  m.side = on ? THREE.DoubleSide : THREE.FrontSide;
}

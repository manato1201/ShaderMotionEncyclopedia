// 頂点アニメーション(VAT)(Three.js)
// 旗の波打ちをデータテクスチャ(横=頂点 375、縦=フレーム 32、RGBA float)に焼き込み、
// GLSL の頂点シェーダーで読んで再生する。RGB=変位、A=陰影の明るさ。
import * as THREE from "three";
import source from "../../../shaders/vertex-animation-texture.glsl?raw";
import { splitStages } from "../../kit/glsl";
import { TAU, fract } from "../../kit/math";

/** ループ秒数。焼き込みはこの周期で 1 周する */
export const VAT_LOOP = 4;
export const VAT_COLS = 25;
export const VAT_ROWS = 15;
export const VAT_FRAMES = 32;
export const VAT_VERTS = VAT_COLS * VAT_ROWS;

/** 旗の波打ち(焼き込み前の変形)。u=付け根からの距離 0..1、phase=時刻の位相 */
export function flagWave(u: number, v: number, phase: number): { dz: number; dy: number; shade: number } {
  const amp = 0.22 * u * u;                              // 先端ほど大きく
  const wave = Math.sin(u * 9.0 - phase * 2 + v * 1.5);
  const wave2 = Math.sin(u * 17.0 - phase * 3 + v * 4.0);
  const dz = amp * (wave * 0.8 + wave2 * 0.25);
  const dy = amp * 0.35 * Math.sin(u * 7.0 - phase * 2 + 1.2);
  // 波の傾きから陰影の明るさを焼く
  const slope = Math.cos(u * 9.0 - phase * 2 + v * 1.5);
  const shade = 0.5 + 0.5 * slope * (0.3 + 0.7 * u);
  return { dz, dy, shade };
}

/** 波打ちを VAT テクスチャに焼く */
export function bakeFlagVat(): THREE.DataTexture {
  const data = new Float32Array(VAT_VERTS * VAT_FRAMES * 4);
  for (let f = 0; f < VAT_FRAMES; f++) {
    const phase = (f / VAT_FRAMES) * TAU;
    for (let row = 0; row < VAT_ROWS; row++) {
      for (let col = 0; col < VAT_COLS; col++) {
        const u = col / (VAT_COLS - 1);
        const v = row / (VAT_ROWS - 1);
        const w = flagWave(u, v, phase);
        const id = row * VAT_COLS + col;
        const o = (f * VAT_VERTS + id) * 4;
        data[o] = 0;
        data[o + 1] = w.dy;
        data[o + 2] = w.dz;
        data[o + 3] = w.shade;
      }
    }
  }
  const tex = new THREE.DataTexture(data, VAT_VERTS, VAT_FRAMES, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

/** 時刻 t の再生フレーム番号(整数部)。HUD の実値用 */
export function vatFrame(t: number): number {
  return Math.floor(fract(t / VAT_LOOP) * VAT_FRAMES);
}

export function createVatFlagMaterial(vat: THREE.DataTexture): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: VAT_LOOP },
      uOn: { value: 1 },
      uVat: { value: vat },
      uVatSize: { value: new THREE.Vector2(VAT_VERTS, VAT_FRAMES) },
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

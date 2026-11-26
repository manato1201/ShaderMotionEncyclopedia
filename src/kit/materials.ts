/* 自作の素材。全デモで同じ色の札(PALETTE)と同じ粗さの段階を使い、質感を揃える。
   色は sRGB の 16 進で書く(Three.js の色管理で線形に直る)。 */
import * as THREE from "three";

export const PALETTE = {
  /** 舞台の背景・霧 */
  void: "#0c0e11",
  floor: "#15171b",
  /** 小道具の基本の 3 色 */
  bone: "#e4dfd6",
  stone: "#8d939b",
  graphite: "#2a2d33",
  ink: "#16181c",
  /** 差し色(見本ごとに 1 つだけ強く使う) */
  teal: "#3fd8c7",
  amber: "#ffb056",
  coral: "#ff6f61",
  violet: "#9a8cff",
} as const;

export type PaletteKey = keyof typeof PALETTE;
const col = (c: string | PaletteKey): THREE.Color =>
  new THREE.Color(c in PALETTE ? PALETTE[c as PaletteKey] : c);

/** 素材を作る関数の集まり。作ったものは Stage が破棄する */
export function createMaterials(
  track: <T extends { dispose(): void }>(x: T) => T,
) {
  return {
    /** 陶器: 明るい色の小道具の基本 */
    ceramic: (c: string | PaletteKey = "bone") =>
      track(
        new THREE.MeshPhysicalMaterial({
          color: col(c),
          roughness: 0.42,
          clearcoat: 0.35,
          clearcoatRoughness: 0.4,
        }),
      ),
    /** つや消し: 台・床まわり */
    matte: (c: string | PaletteKey = "graphite") =>
      track(
        new THREE.MeshStandardMaterial({
          color: col(c),
          roughness: 0.92,
          metalness: 0,
        }),
      ),
    /** 樹脂: 少しつや */
    plastic: (c: string | PaletteKey = "stone") =>
      track(
        new THREE.MeshStandardMaterial({
          color: col(c),
          roughness: 0.38,
          metalness: 0,
        }),
      ),
    /** 金属(ヘアライン程度の粗さ) */
    metal: (c: string | PaletteKey = "stone") =>
      track(
        new THREE.MeshStandardMaterial({
          color: col(c),
          roughness: 0.32,
          metalness: 1,
        }),
      ),
    /** 鏡面の金属 */
    chrome: () =>
      track(
        new THREE.MeshStandardMaterial({
          color: col("#d8dde3"),
          roughness: 0.06,
          metalness: 1,
        }),
      ),
    /** ゴム: 黒く粗い */
    rubber: () =>
      track(
        new THREE.MeshStandardMaterial({
          color: col("ink"),
          roughness: 1,
          metalness: 0,
        }),
      ),
    /** 発光(ブルームで光る強さ = intensity) */
    glow: (c: string | PaletteKey = "teal", intensity = 2.5) =>
      track(
        new THREE.MeshStandardMaterial({
          color: col("ink"),
          emissive: col(c),
          emissiveIntensity: intensity,
          roughness: 0.6,
        }),
      ),
    /** 線 */
    line: (c: string | PaletteKey = "stone", opacity = 1) =>
      track(
        new THREE.LineBasicMaterial({
          color: col(c),
          transparent: opacity < 1,
          opacity,
        }),
      ),
  };
}
export type Materials = ReturnType<typeof createMaterials>;
export { col as paletteColor };

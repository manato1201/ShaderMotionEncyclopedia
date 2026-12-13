// 大きさの勾配(Three.js)
// 見かけの大きさはおよそ「実寸 ÷ 距離」。同じ実寸の物を奥へ並べると、遠い物ほど画面では小さく見える。
// 逆に実寸を距離に比例させると(実寸 = 基準の実寸 × 距離 ÷ 基準距離)、画面上の大きさがそろって奥行きが読みにくくなる。
import * as THREE from "three";

export type SizeGradient = {
  /** 箱の個数 */
  count: number;
  /** 基準の実寸(箱の一辺) */
  baseSize: number;
  /** 奥への間隔 */
  spacing: number;
  /** 基準にする箱の番号(0 始まり)。この箱はどちらの状態でも実寸が変わらない */
  referenceIndex: number;
  /** ループ秒数(カメラの揺れ) */
  loop: number;
};

export const SIZE_GRADIENT: SizeGradient = {
  count: 6,
  baseSize: 1.0,
  spacing: 1.9,
  referenceIndex: 2,
  loop: 6,
};

/** i 番目の箱の置き場所(原点から奥へ等間隔。原点は箱の底の中心) */
export function boxPosition(i: number, spacing: number): THREE.Vector3 {
  return new THREE.Vector3(0, 0, -i * spacing);
}

/** 見かけの大きさ(画面上の大きさに比例する量) */
export function apparentSize(size: number, distance: number): number {
  return size / Math.max(distance, 1e-6);
}

/**
 * 強さ strength(0..1)での実寸。
 * 0 = 実寸が全部同じ(遠いほど小さく見える自然な勾配)。
 * 1 = 実寸が距離に比例し、見かけの大きさが基準の箱とそろう。
 */
export function sizeWithStrength(
  baseSize: number,
  distance: number,
  referenceDistance: number,
  strength: number,
): number {
  const ratio = Math.max(distance, 1e-6) / Math.max(referenceDistance, 1e-6);
  return baseSize * Math.pow(ratio, strength);
}

export type SizeGradientResult = {
  /** 各箱の実寸 */
  sizes: number[];
  /** カメラから各箱までの距離 */
  distances: number[];
  /** 基準の箱までの距離 */
  referenceDistance: number;
};

/** 箱の置き場所とカメラ位置から、各箱の実寸と距離を求める(物は動かさない) */
export function computeSizes(
  positions: readonly THREE.Vector3[],
  cameraPosition: THREE.Vector3,
  opts: SizeGradient,
  on: boolean,
): SizeGradientResult {
  const distances = positions.map((p) => p.distanceTo(cameraPosition));
  const referenceDistance = distances[opts.referenceIndex] ?? distances[0] ?? 1;
  const strength = on ? 0 : 1;
  const sizes = distances.map((d) =>
    sizeWithStrength(opts.baseSize, d, referenceDistance, strength),
  );
  return { sizes, distances, referenceDistance };
}

/**
 * 箱に実寸を反映する。箱は一辺 baseSize・原点が底の中心で作ってある前提で、
 * scale を実寸 ÷ baseSize にする(底は床に付いたまま大きくなる)。
 */
export function applySizeGradient(
  boxes: readonly THREE.Object3D[],
  cameraPosition: THREE.Vector3,
  opts: SizeGradient,
  on: boolean,
): SizeGradientResult {
  const result = computeSizes(
    boxes.map((b) => b.position),
    cameraPosition,
    opts,
    on,
  );
  boxes.forEach((box, i) => {
    const s = (result.sizes[i] ?? opts.baseSize) / opts.baseSize;
    box.scale.setScalar(s);
  });
  return result;
}

/** カメラのわずかな揺れ。ループの頭と尻で 0 に戻るので、つなぎ目で絵が一致する */
export function cameraSway(t: number, loop: number): THREE.Vector3 {
  const phase = (2 * Math.PI * t) / loop;
  return new THREE.Vector3(0.35 * Math.sin(phase), 0.1 * Math.sin(2 * phase), 0);
}

/* 格子ボルツマン法の移流衝突 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lattice-boltzmann-stream-collide",
  cat: "flow",
  kind: "shader",
  order: 2280,
  title: "格子ボルツマン法の移流衝突",
  aka: ["Lattice Boltzmann Method"],
  summary: "格子ボルツマン法は各セルで方向ごとの粒子分布を持ち、平衡分布へ寄せる衝突と隣セルへの移動を繰り返して流れを得る。デモでは分布の偏りが流れの向きを表す様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "分布を持たず流れが表せない", on: "移流と衝突の反復で流れが生まれる" },
  values: ["loop 6s", "count 27 · freq 14", "cycles 4 / loop · amp 0.18", "#5f0f40 → #fb8b24 → #ffe8d6"],
};
export default meta;

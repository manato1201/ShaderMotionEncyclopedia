/* 深度範囲キーによる出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-range-key-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2070,
  title: "深度範囲キーによる出現",
  aka: ["Depth Range Key Reveal"],
  summary: "距離で順序を決めると、空間的な前後関係そのものが出現の順序になる。手前から開けば視線が奥へ導かれ、奥から開けば手前の物が最後に際立つ。デモでは手前の列から奥の列へ順に現れる要素の並びとして見せる。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "前後が同時に見える配置", on: "距離の順に現れる配置" },
  values: ["loop 5s", "count 48 · freq 7", "cycles 3 / loop · amp 0.42", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;

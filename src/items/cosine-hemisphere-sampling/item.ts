/* 余弦重み半球サンプリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cosine-hemisphere-sampling",
  cat: "lighting",
  kind: "shader",
  order: 2840,
  title: "余弦重み半球サンプリング",
  aka: ["Cosine-Weighted Hemisphere Sampling"],
  summary: "寄与の大きい法線近くの方向を多く引くと、同じレイ数でも間接光の粒立ちが減る。デモでは半球の頂点付近に点が集まる様子として見せる。",
  loop: 8,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "均一に方向を引く", on: "法線近くに集まる方向" },
  values: ["loop 8s", "count 40 · freq 5", "cycles 2 / loop · amp 0.33", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;

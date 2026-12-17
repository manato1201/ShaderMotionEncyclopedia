/* 光源空間透視シャドウマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lispsm-perspective-warp",
  cat: "lighting",
  kind: "shader",
  order: 2400,
  title: "光源空間透視シャドウマップ",
  aka: ["Light Space Perspective Shadow Maps"],
  summary: "カメラ近傍の影ほど大きく見える性質に合わせ、光源空間の透視変換で手前へテクセルを集める。デモでは手前で細かく奥で粗くなる格子の歪みとして見せる。",
  loop: 4,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "均一な密度の影地図", on: "手前へ寄せた密度" },
  values: ["loop 4s", "count 86 · freq 11", "cycles 3 / loop · amp 0.48", "#ef476f → #118ab2 → #ffd166"],
};
export default meta;

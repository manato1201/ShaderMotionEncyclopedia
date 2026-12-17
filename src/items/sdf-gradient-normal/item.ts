/* 勾配による法線推定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-gradient-normal",
  cat: "sdf",
  kind: "shader",
  order: 2160,
  title: "勾配による法線推定",
  aka: ["SDF Gradient Normal"],
  summary: "四面体の頂点で標本を取ると、少ない評価回数で勾配が得られる。デモでは球の表面の勾配として、法線と陰影の関係をなぞらえる。",
  loop: 4,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "メッシュの法線に頼る", on: "距離場の微分で法線を得る" },
  values: ["loop 4s", "count 21 · freq 6", "cycles 4 / loop · amp 0.45", "#14213d → #fca311 → #e5e5e5"],
};
export default meta;

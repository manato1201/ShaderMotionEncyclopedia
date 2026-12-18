/* 回避ローリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dodge-roll",
  cat: "motion-character",
  kind: "motion",
  order: 90,
  title: "回避ローリング",
  aka: ["Dodge Roll", "ローリング", "前転回避"],
  summary: "身を丸めて一回転しながら横へ移動し、飛んでくる攻撃の下をくぐる回避動作。回転と移動が同期し、姿勢が低くなるので、当たり判定が小さいことも伝わる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "立ったまま横滑り", on: "丸まって一回転しながら移動" },
  values: ["loop 5s", "移動距離 2.5", "回転 360°", "回転中は姿勢が低くなる", "往復でループ"],
  related: ["jump-arc", "landing-impact-absorption", "walk-cycle-bob"]
};
export default meta;

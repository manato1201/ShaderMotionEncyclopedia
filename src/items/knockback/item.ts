/* ノックバック — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "knockback",
  cat: "motion-character",
  kind: "motion",
  order: 180,
  title: "ノックバック",
  aka: ["Knockback", "吹き飛び", "のけぞり"],
  summary:
    "打撃を受けた瞬間に体が後ろへ弾き飛ばされ、摩擦で減速しながら止まる動き。移動量は指数関数で減衰させ、体ののけぞりと腕の振り回し、足元の土煙を添えると衝撃の大きさが伝わる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "打撃を受けても踏みとどまる", on: "後ろへ弾き飛ばされて滑って止まる" },
  values: [
    "loop 4s",
    "打撃 t=1.0s",
    "吹き飛び距離 1.6 m",
    "減衰 1−exp(−3t)",
    "復帰 歩いて戻る 1.4s",
  ],
  related: ["hit-stop-freeze-impact", "landing-impact-absorption"],
};
export default meta;

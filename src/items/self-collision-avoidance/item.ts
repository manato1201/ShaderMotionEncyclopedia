/* 自己衝突回避(腕と体の押し合い) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "self-collision-avoidance",
  cat: "motion-blend",
  kind: "motion",
  order: 310,
  title: "自己衝突回避(腕と体の押し合い)",
  aka: ["Self Collision", "めり込み防止"],
  summary: "腕を体に寄せたとき、表面同士が押し合うことで肉の厚みがあるように見える。腕でお腹を押す動作で、onではお腹が押し出されて腕が表面で止まり、offでは腕が体にめり込んでしまう。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["bold", "explanatory"],
  compare: { off: "腕が体にめり込む", on: "近づくと押し戻されて止まる" },
  values: ["loop 5s", "めり込み深さ 最大 約0.08", "押し出しで相殺"],
};
export default meta;

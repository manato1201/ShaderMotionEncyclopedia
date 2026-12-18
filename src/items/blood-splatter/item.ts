/* 血しぶき — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blood-splatter",
  cat: "shader-vfx",
  kind: "shader",
  order: 30,
  title: "血しぶき",
  aka: ["Blood Splatter", "血", "飛沫"],
  summary: "着弾点を中心に、飛沫の粒を放射状へ飛ばして重力で落とし、壁に残る染みを時間で濃くする。飛ぶ粒と残る染みの二段構えで、衝撃の瞬間とその跡が同時に見える。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["tense", "bold"],
  compare: { off: "きれいな壁", on: "飛沫が飛び、染みが残る" },
  values: ["loop 5s", "飛沫 42 粒", "重力で落下", "染みは着弾後に濃くなる", "amount 1.0"],
  related: ["dissolve", "smoke-rise", "hit-stop-freeze-impact"]
};
export default meta;

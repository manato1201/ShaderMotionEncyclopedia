/* 歩行の足裏ローリング(踵から爪先へ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reverse-foot-roll-pivot",
  cat: "motion-character",
  kind: "motion",
  order: 280,
  title: "歩行の足裏ローリング(踵から爪先へ)",
  aka: ["Foot Roll", "リバースフット"],
  summary: "歩行では接地した足の支点が踵から爪先へ移り、体がその上を転がるように進む。トレッドミルを歩く人物で、onでは支点が移って足が地面に張り付き、offの足首だけの回転では爪先が滑って引きずる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "足首だけで回して爪先が滑る", on: "支点が踵から爪先へ移る" },
  values: ["loop 4s · 2歩", "支点 踵→足裏→爪先", "ベルト速度 1.1"],
};
export default meta;

/* 曲がりが残る変形(塑性変形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "plastic-yield-permanent-deformation",
  cat: "motion-physics",
  kind: "motion",
  order: 210,
  title: "曲がりが残る変形(塑性変形)",
  aka: ["Plastic Deformation"],
  summary: "応力が降伏点を超えた分だけ元の形自体が書き換わり、力を抜いても変形が残る。プレスで金属棒を曲げて離したとき、曲がったまま残る様子と真っ直ぐに戻る様子を比べる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "離すと真っ直ぐに戻る", on: "離しても曲がったまま残る" },
  values: ["loop 4s", "最大曲げ 先端 1.09m", "降伏点 先端 0.44m", "残留 先端 0.66m"],
};
export default meta;

/* 体積保存の押し潰し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "volume-preserving-squash",
  cat: "motion-basic",
  kind: "motion",
  order: 310,
  title: "体積保存の押し潰し",
  aka: ["Volume Preservation"],
  summary: "一方向へ潰した分だけ他方向へ広げ、変形のヤコビアンの行列式を1に保って体積を一定にする。デモでは上下に潰れるほど横へ広がり、全体の体積が変わらない様子として見せる。",
  loop: 10,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "潰れて体積の減る形", on: "横へ広がって体積を保つ形" },
  values: ["loop 10s", "count 34 · freq 3", "cycles 3 / loop · amp 0.48", "#00bbf9 → #00f5d4 → #f15bb5"],
};
export default meta;

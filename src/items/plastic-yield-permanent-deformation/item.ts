/* 塑性変形(降伏と永久変形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "plastic-yield-permanent-deformation",
  cat: "deform",
  kind: "shader",
  order: 2180,
  title: "塑性変形(降伏と永久変形)",
  aka: ["Plastic Deformation"],
  summary: "応力が降伏点を超えた分だけ元の形自体が書き換わり、力を抜いても変形が残る。デモでは強く曲げた部分が、力を抜いても曲がったまま残る様子として見せる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "力を抜くと戻る変形", on: "曲がったまま残る変形" },
  values: ["loop 4s", "count 76 · freq 9", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;

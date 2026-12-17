/* 角度の巻き戻し補間(最短の向きへ回る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "euler-angle-wrap-lerp",
  cat: "interpolation",
  kind: "motion",
  order: 2180,
  title: "角度の巻き戻し補間(最短の向きへ回る)",
  aka: ["Angle Wrap Interpolation"],
  summary: "境界の手前から境界の向こうへは、大きく戻るより少し進む方が短く、差の巻き戻しが要る。デモでは目盛りの境目を短く越える回転として見せる。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "境界で大きく逆回転する", on: "境目を短く越える" },
  values: ["loop 6s", "count 62 · freq 15", "cycles 2 / loop · amp 0.27", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;

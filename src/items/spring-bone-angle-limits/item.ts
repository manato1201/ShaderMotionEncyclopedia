/* スプリングボーンと角度制限 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spring-bone-angle-limits",
  cat: "motion-blend",
  kind: "motion",
  order: 360,
  title: "スプリングボーンと角度制限",
  aka: ["Spring Bone"],
  summary: "髪やスカートのボーンをばねと減衰で揺らし、角度制限と衝突球で体の内側へ入り込まないよう止める。デモでは髪の束が遅れて揺れ、肩に当たって止まる様子として見せる。",
  loop: 10,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "硬く固定された髪", on: "揺れて衝突で止まる髪" },
  values: ["loop 10s", "count 59 · freq 4", "cycles 2 / loop · amp 0.43", "#9b5de5 → #f15bb5 → #fee440"],
};
export default meta;

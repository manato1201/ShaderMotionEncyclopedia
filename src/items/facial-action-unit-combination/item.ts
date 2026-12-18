/* アクションユニットのブレンドシェイプ実装 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "facial-action-unit-combination",
  cat: "motion-blend",
  kind: "motion",
  order: 140,
  title: "アクションユニットのブレンドシェイプ実装",
  aka: ["Facial Action Unit Rig"],
  summary: "眉・まぶた・口角などのアクションユニットを個別の補正形状として持ち、強さと左右差で合成して表情を作る。デモでは眉と口角の単位が別々に動き、組合せで表情が変わる様子として見せる。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "無表情の顔", on: "単位ごとの補正で作る表情" },
  values: ["loop 8s", "count 17 · freq 12", "cycles 4 / loop · amp 0.53", "#606c38 → #dda15e → #fefae0"],
};
export default meta;

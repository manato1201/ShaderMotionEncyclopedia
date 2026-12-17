/* HBAO(地平線角の遮蔽) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hbao-horizon-ao",
  cat: "lighting",
  kind: "shader",
  order: 2500,
  title: "HBAO(地平線角の遮蔽)",
  aka: ["Horizon-Based Ambient Occlusion"],
  summary: "各方向で最も高い遮蔽物の角度を地平線として測り、その角度範囲から遮蔽率を推定する。デモでは方向ごとの地平線の高さが暗さになる様子として見せる。",
  loop: 4,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "遮蔽を測らない環境光", on: "地平線角で決まる暗さ" },
  values: ["loop 4s", "count 76 · freq 5", "cycles 1 / loop · amp 0.38", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;

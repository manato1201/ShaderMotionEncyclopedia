/* カスケードシャドウマップ(距離で分割) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cascaded-shadow-maps",
  cat: "lighting",
  kind: "shader",
  order: 2300,
  title: "カスケードシャドウマップ(距離で分割)",
  aka: ["Cascaded Shadow Maps"],
  summary: "遠近で必要な影の細かさが違うため、視錐台を距離帯に切って近い帯ほど狭い範囲へ解像度を集中させる。デモでは板を距離帯の段として見せ、帯ごとに模様の細かさが切り替わる様子を示す。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一枚の影地図で全距離", on: "距離帯ごとに密度が変わる" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.18", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;

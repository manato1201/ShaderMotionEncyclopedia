/* VHSエフェクト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vhs-effect",
  cat: "shader-post",
  kind: "shader",
  order: 470,
  title: "VHSエフェクト",
  aka: ["VHS", "ビデオテープ", "トラッキングノイズ", "アナログ"],
  summary:
    "古いビデオテープの再生画面。色が横ににじみ、走査線とノイズが乗り、トラッキングの乱れた帯が画面を流れ、下端では映像が折れ曲がる。元の映像を3回ずらして引く色ずれで作る。",
  loop: 6,
  uses: ["film", "ui", "game"],
  impressions: ["dreamy", "tense"],
  compare: { off: "きれいな元の映像", on: "VHSの再生画面" },
  values: [
    "loop 6s",
    "ノイズ noiseAmt 0.70",
    "トラッキング trackingAmt 0.80",
    "色ずれ 横 0.006",
    "走査線 110周期",
  ],
  related: ["film-grain", "glitch-slice"],
};
export default meta;

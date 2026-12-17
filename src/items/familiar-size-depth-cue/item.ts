/* 熟知した大きさによる距離の推定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "familiar-size-depth-cue",
  cat: "depth",
  kind: "motion",
  order: 2180,
  title: "熟知した大きさによる距離の推定",
  aka: ["Familiar Size Cue"],
  summary: "よく知る物の像が小さいほど遠くにあると読まれるため、大きさの記憶が距離の推定を支える。記憶と違う大きさで描くと、距離の読みが意図せずずれる。デモでは同じ形の要素を大きさだけ変えて並べ、距離の読みが変わる様子として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "大きさの手がかりがない配置", on: "記憶の大きさで距離が読める配置" },
  values: ["loop 6s", "count 24 · freq 12", "cycles 2 / loop · amp 0.465", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;

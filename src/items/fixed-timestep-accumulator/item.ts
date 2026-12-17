/* 固定刻みとアキュムレータ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fixed-timestep-accumulator",
  cat: "physics",
  kind: "motion",
  order: 2070,
  title: "固定刻みとアキュムレータ",
  aka: ["Fixed Timestep Accumulator"],
  summary: "描画の速さが変わっても物理の刻みが一定に保たれ、同じ入力では挙動が再現しやすくなる。デモでは描画間隔が揺れても物理の進みが均一に保たれる様子として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "描画間隔で挙動が変わる", on: "刻み一定で挙動が再現しやすい" },
  values: ["loop 5s", "count 36 · freq 5", "cycles 2 / loop · amp 0.3", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;

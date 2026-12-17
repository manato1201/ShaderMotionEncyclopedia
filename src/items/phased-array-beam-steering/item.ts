/* フェーズドアレイの位相勾配 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phased-array-beam-steering",
  cat: "array",
  kind: "motion",
  order: 2220,
  title: "フェーズドアレイの位相勾配",
  aka: ["Phased Array Beam Steering"],
  summary: "位相の傾きを変えると、波が強め合う向きだけが変わり、要素自体はその場で振動し続ける。デモでは位相勾配に応じて明るい帯の向きが振れる様子として見せる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["dreamy", "soft"],
  compare: { off: "正面にだけ強め合う", on: "位相勾配で向きが振れる" },
  values: ["loop 5s", "count 40 · freq 4", "cycles 2 / loop · amp 0.4", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;

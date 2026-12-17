/* 視線の受け渡し位置の設計 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gaze-handoff-positioning",
  cat: "reveal",
  kind: "shader",
  order: 2150,
  title: "視線の受け渡し位置の設計",
  aka: ["Gaze Handoff Positioning"],
  summary: "視線の移動が大きいほど、遷移後に主題を探し直す時間が生まれる。新しい主題を旧い注視点の近傍に置くと、探し直しなしに読みが続く。デモでは注視点の近くに次の主題が現れる配置と、遠くに現れる配置として見せる。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "主題を探し直す配置", on: "視線がそのまま続く配置" },
  values: ["loop 10s", "count 60 · freq 3", "cycles 3 / loop · amp 0.33", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;

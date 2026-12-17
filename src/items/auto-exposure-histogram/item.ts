/* ヒストグラムによる自動露出 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "auto-exposure-histogram",
  cat: "screen",
  kind: "shader",
  order: 2150,
  title: "ヒストグラムによる自動露出",
  aka: ["Auto Exposure"],
  summary: "明るい場所へカメラを向けると全体が暗く調整され、暗い場所では持ち上がる。デモでは棒の列の高さの分布として、露出が追従する考え方をなぞらえる。",
  loop: 10,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "露出が固定で白飛びや黒潰れ", on: "分布に合わせて露出が追従する" },
  values: ["loop 10s", "count 38 · freq 8", "cycles 3 / loop · amp 0.36", "#5f0f40 → #fb8b24 → #e36414"],
};
export default meta;

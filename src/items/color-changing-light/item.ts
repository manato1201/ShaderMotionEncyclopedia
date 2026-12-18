/* 色が巡る照明(色相を回す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "color-changing-light",
  cat: "shader-light",
  kind: "shader",
  order: 150,
  title: "色が巡る照明(色相を回す)",
  aka: ["Color Changing Light", "カラーライティング"],
  summary: "照明の色相をゆっくり一周させると、白い物や床の色が次々に移り変わる。物の色は変えず光の色だけを回すので、同じ舞台が時間帯や場面の違う絵に見える。色相の進み方で印象の速さが決まる。",
  loop: 8,
  uses: ["ui", "film", "product"],
  impressions: ["dreamy", "bold"],
  compare: { off: "白い光で固定", on: "色相が一周する" },
  values: ["色相 360° / 8s", "彩度 85% · 明度 60%", "点光源 1 灯 · 高さ 3.2", "小道具 5 点"],
  related: ["glow-pulse-light", "neon-sign-flicker", "rim-light-orbit"]
};
export default meta;

/* 軸方向の色収差 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "axial-chromatic-aberration",
  cat: "screen",
  kind: "shader",
  order: 2070,
  title: "軸方向の色収差",
  aka: ["Axial Chromatic Aberration"],
  summary: "色ごとにピントの合う距離が違うので、焦点の前後でぼけの縁の色が入れ替わる。デモでは球の表面の同心円として、前後で色縁が入れ替わる考え方をなぞらえる。",
  loop: 5,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "ぼけに色の偏りが無い", on: "前後で色縁が入れ替わる" },
  values: ["loop 5s", "count 94 · freq 7", "cycles 3 / loop · amp 0.2", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;

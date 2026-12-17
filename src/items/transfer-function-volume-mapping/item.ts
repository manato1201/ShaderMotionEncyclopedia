/* 伝達関数による体積マッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "transfer-function-volume-mapping",
  cat: "volumetrics",
  kind: "shader",
  order: 2270,
  title: "伝達関数による体積マッピング",
  aka: ["Transfer Function"],
  summary: "伝達関数は体積データのスカラー値を色と不透明度へ写像し、骨だけ・血管だけのように構造を選んで見せる。デモでは写像の山を動かすと見える構造が切り替わる様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "全密度が一様に見えて埋もれる", on: "写像で構造を選んで見せる" },
  values: ["loop 10s", "count 41 · freq 6", "cycles 2 / loop · amp 0.27", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;

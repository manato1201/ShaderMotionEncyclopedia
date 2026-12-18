/* ローリングシャッターの傾き — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rolling-shutter-skew",
  cat: "motion-camera",
  kind: "motion",
  order: 300,
  title: "ローリングシャッターの傾き",
  aka: ["Rolling Shutter Skew"],
  summary: "読み出しに時間がかかると、画面の上と下で撮影時刻がずれる。カメラが速くパンする駅のホームで、柱や建物が斜めに歪む様子と、全行同時で真っ直ぐ写る場合を比べる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全行同時で真っ直ぐ写る", on: "柱と建物が斜めに歪む" },
  values: ["loop 10s", "読み出し 33ms", "上下のずれ 最大 0.97m(誇張)", "パン 2 往復"],
};
export default meta;

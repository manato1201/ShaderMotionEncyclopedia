/* 形の恒常性と傾斜面の補正 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shape-constancy-slant-correction",
  cat: "depth",
  kind: "motion",
  order: 2140,
  title: "形の恒常性と傾斜面の補正",
  aka: ["Shape Constancy and Slant"],
  summary: "円が斜めになると像は楕円に圧縮されるが、傾きが分かれば円として読める。傾きの手がかりが弱いと、楕円そのものとして知覚されやすくなる。デモでは傾いた円と、傾きの手がかりの有無による読みの違いとして見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "soft"],
  compare: { off: "楕円として読まれる像", on: "円として読まれる像" },
  values: ["loop 8s", "count 18 · freq 14", "cycles 2 / loop · amp 0.285", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;

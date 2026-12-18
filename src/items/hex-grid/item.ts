/* 六角格子 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hex-grid",
  cat: "shader-procedural",
  kind: "shader",
  order: 210,
  title: "六角格子",
  aka: ["Hex Grid", "ハニカム"],
  summary: "座標を六角形のセルへ写し、セルの中心からの距離で縁を出す。四角の格子と違い、隣り合うセルとの境目が斜めに走り、蜂の巣のような並びになる。",
  loop: 6,
  uses: ["ui", "game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "四角の格子", on: "六角形のセルと縁" },
  values: ["loop 6s", "横 16 セル", "縁の幅 smoothstep 0.44〜0.50", "光の波 1 周 / 6s"],
  related: ["plasma-sine", "dissolve"]
};
export default meta;

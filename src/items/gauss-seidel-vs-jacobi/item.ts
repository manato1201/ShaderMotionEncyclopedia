/* ガウス・ザイデルとヤコビの更新順序 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gauss-seidel-vs-jacobi",
  cat: "physics",
  kind: "motion",
  order: 2160,
  title: "ガウス・ザイデルとヤコビの更新順序",
  aka: ["Gauss-Seidel vs Jacobi"],
  summary: "同じ拘束の集合でも、更新の順序と使い方で収束の速さと並列化のしやすさが入れ替わる。デモでは二方式で誤差が減る速さの違いとして見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "更新順序を気にしない", on: "順序で収束が変わる" },
  values: ["loop 6s", "count 48 · freq 6", "cycles 2 / loop · amp 0.35", "#7209b7 → #4cc9f0 → #f7f7f7"],
};
export default meta;

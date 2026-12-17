/* スプリットサム近似 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "split-sum-ibl",
  cat: "lighting",
  kind: "shader",
  order: 2780,
  title: "スプリットサム近似",
  aka: ["Split-Sum Approximation"],
  summary: "粗さごとにぼかした環境と、視線と粗さで引く補正表を掛けると、鏡面の環境光を二回の参照で近似できる。デモでは粗さの段ごとに反射のぼけが変わる球として見せる。",
  loop: 6,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "積分をその場で計算", on: "事前計算の積で近似" },
  values: ["loop 6s", "count 78 · freq 3", "cycles 4 / loop · amp 0.31", "#e76f51 → #2a9d8f → #f4f1de"],
};
export default meta;

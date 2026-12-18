/* 先細りの変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "taper-deform",
  cat: "shader-procedural",
  kind: "shader",
  order: 610,
  title: "先細りの変形",
  aka: ["Taper Deformer", "テーパー", "すぼめる"],
  summary: "高さの割合に応じて断面の倍率を下げ、塔の頂上ほど細くすぼめる変形。根元の太さは変えずに先だけを細くできるので、木の幹や塔、角のような形の印象を一つの数値で調整できる。",
  loop: 6,
  uses: ["product", "game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "断面を一様に細くする", on: "頂上ほど細くすぼめる" },
  values: ["倍率 = 1 − 0.65 · a · (y/2.2)", "頂上の断面 最大 0.35 倍", "a は 6s で 0→1→0", "塔 0.7 × 2.2 · 高さ 64 分割"],
  related: ["bend-deform", "shear-deform", "twist-deform"]
};
export default meta;

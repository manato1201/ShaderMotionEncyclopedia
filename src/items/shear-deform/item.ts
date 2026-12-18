/* せん断の変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shear-deform",
  cat: "shader-procedural",
  kind: "shader",
  order: 500,
  title: "せん断の変形",
  aka: ["Shear Deformer", "シアー", "斜めにずらす"],
  summary: "高さに比例した量だけ横へずらし、まっすぐの塔を平行四辺形のように斜めへ倒す変形。回転と違って上下の面は水平のままなので、風に押される建物や斜体の文字のような傾きが作れる。",
  loop: 6,
  uses: ["ui", "diagram", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "塔全体を横へ滑らせる", on: "高さに比例して斜めにずらす" },
  values: ["x += 0.55 · sin(2πt/6) · y", "頂上のずれ 最大 1.21", "上下の面は水平のまま", "塔 0.7 × 2.2 · 高さ 64 分割"],
  related: ["bend-deform", "taper-deform", "twist-deform"]
};
export default meta;

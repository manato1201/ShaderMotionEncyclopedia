/* 渦度閉じ込め力 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vorticity-confinement-force",
  cat: "flow",
  kind: "shader",
  order: 2140,
  title: "渦度閉じ込め力",
  aka: ["Vorticity Confinement"],
  summary: "渦度閉じ込めは渦度の勾配方向と渦度ベクトルの外積による力を加え、小さな渦が拡散で消えるのを防ぐ。デモでは煙の巻きが細かく残る様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "渦が拡散で消え煙が平板になる", on: "細かい巻きが残り続ける" },
  values: ["loop 8s", "count 18 · freq 14", "cycles 2 / loop · amp 0.36", "#14213d → #3a86ff → #caf0f8"],
};
export default meta;

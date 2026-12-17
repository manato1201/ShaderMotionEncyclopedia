/* 画面誤差による適応テッセレーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "adaptive-screen-space-tessellation",
  cat: "geometryproc",
  kind: "shader",
  order: 2040,
  title: "画面誤差による適応テッセレーション",
  aka: ["Adaptive Tessellation"],
  summary: "画面上での辺の長さや曲率の誤差に応じて、必要な場所だけ分割数を増やす。デモでは近づくほど、また曲がりの強い所ほど網が細かくなる様子として見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "一様に粗い分割", on: "誤差の大きい所だけ細かい分割" },
  values: ["loop 8s", "count 37 · freq 6", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;

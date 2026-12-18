/* 地形の適応テッセレーション（近い所・急な所だけ細かく） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "adaptive-screen-space-tessellation",
  cat: "shader-surface",
  kind: "shader",
  order: 10,
  title: "地形の適応テッセレーション（近い所・急な所だけ細かく）",
  aka: ["Adaptive Tessellation"],
  summary: "山の地形を、画面で大きく見える近い所と斜面の急な所だけ細かく割り、平らで遠い所は粗いままにする。同じ地形でも三角形の総数を抑えながら稜線の形を保てる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "一様に粗い分割で稜線が崩れる", on: "近い所・急斜面だけ細かい分割" },
  values: ["地形 7×5m · 高さ最大 1.65m", "粗い分割 14×10", "適応分割は斜面で最大 8 倍の細かさ(3段分割)"],
};
export default meta;

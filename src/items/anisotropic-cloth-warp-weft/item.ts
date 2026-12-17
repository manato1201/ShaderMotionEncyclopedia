/* 布の異方性(縦糸・横糸・バイアス) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anisotropic-cloth-warp-weft",
  cat: "deform",
  kind: "shader",
  order: 2140,
  title: "布の異方性(縦糸・横糸・バイアス)",
  aka: ["Anisotropic Cloth"],
  summary: "縦糸・横糸方向は伸びにくく、斜めのバイアス方向は伸びやすい布の方向依存の伸縮を再現する。デモでは同じ力でも、糸に沿う方向と斜め方向で伸び方が違う様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "全方向に同じ伸び", on: "方向で伸び方の違う布" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 1 / loop · amp 0.18", "#2ec4b6 → #f4f1de → #e07a5f"],
};
export default meta;

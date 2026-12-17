/* ボクセル円錐追跡GI — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "voxel-cone-tracing-gi",
  cat: "lighting",
  kind: "shader",
  order: 2610,
  title: "ボクセル円錐追跡GI",
  aka: ["Voxel Cone Tracing"],
  summary: "ボクセルのミップを円錐の広がりに合わせて辿ると、色移りや柔らかい遮蔽を含む間接光を近似できる。デモでは格子の塊から色がにじんで面を染める様子として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "跳ね返りのない光", on: "近くの色が移る間接光" },
  values: ["loop 4s", "count 39 · freq 16", "cycles 3 / loop · amp 0.32", "#ffb703 → #023047 → #8ecae6"],
};
export default meta;

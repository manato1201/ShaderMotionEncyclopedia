/* 焼き込み頂点AO — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "baked-vertex-ao",
  cat: "lighting",
  kind: "shader",
  order: 2530,
  title: "焼き込み頂点AO",
  aka: ["Baked Vertex Ambient Occlusion"],
  summary: "静止した形状の遮蔽はオフラインで正確に計算して焼き込めるため、実行時は安く安定した暗さが得られる。デモでは形に張り付いた暗さの分布として見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "遮蔽のない一様な明るさ", on: "形に焼き付いた暗さ" },
  values: ["loop 8s", "count 17 · freq 6", "cycles 4 / loop · amp 0.19", "#f72585 → #4361ee → #4cc9f0"],
};
export default meta;

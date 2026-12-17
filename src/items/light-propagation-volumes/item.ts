/* 光伝播ボリューム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "light-propagation-volumes",
  cat: "lighting",
  kind: "shader",
  order: 2710,
  title: "光伝播ボリューム",
  aka: ["Light Propagation Volumes"],
  summary: "光を格子のセル間で少しずつ運ぶと、遮蔽物を回り込む柔らかい間接光を近似できる。デモでは明るさが格子を伝って広がる様子として見せる。",
  loop: 4,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "伝播しない環境光", on: "格子を伝って広がる光" },
  values: ["loop 4s", "count 29 · freq 10", "cycles 1 / loop · amp 0.22", "#f72585 → #4361ee → #4cc9f0"],
};
export default meta;

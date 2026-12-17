/* 空気巻き込み粒子の分類と運動 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "air-entrainment-secondary-particles",
  cat: "flow",
  kind: "shader",
  order: 2270,
  title: "空気巻き込み粒子の分類と運動",
  aka: ["Air Entrainment"],
  summary: "空気巻き込みで生まれた二次粒子は、周囲の液体粒子が多いほど泡、表面付近では泡立ち、孤立すれば飛沫として分類され、それぞれ浮上・表面追従・弾道運動をする。デモでは点群の振る舞いの分かれ方として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "分類せず一様に動かす", on: "囲まれ方で運動が分かれる" },
  values: ["loop 5s", "count 20 · freq 11", "cycles 3 / loop · amp 0.54", "#3a0ca3 → #4361ee → #4cc9f0"],
};
export default meta;

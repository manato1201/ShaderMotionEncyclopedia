/* 二相間の双方向抗力カップリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "two-way-drag-coupling",
  cat: "flow",
  kind: "shader",
  order: 2220,
  title: "二相間の双方向抗力カップリング",
  aka: ["Two-Way Drag Coupling"],
  summary: "双方向カップリングは粒子への抗力の反作用を流体格子へ配り、粒子群が流れ自体を変える効果を表す。デモでは重い粒の集団が流れを引きずる様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一方通行で流れが粒に影響されない", on: "反作用で流れも引きずられる" },
  values: ["loop 5s", "count 74 · freq 10", "cycles 2 / loop · amp 0.315", "#0b3d5c → #1b9aaa → #f4f1de"],
};
export default meta;

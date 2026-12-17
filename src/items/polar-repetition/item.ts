/* 角度の繰り返し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "polar-repetition",
  cat: "sdf",
  kind: "shader",
  order: 2130,
  title: "角度の繰り返し",
  aka: ["Polar Domain Repetition"],
  summary: "中心からの距離はそのままに、角度だけが区画内へ戻される。デモでは一つの要素が輪状に増える様子を模式的に見せる。",
  loop: 6,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "要素を一つずつ回転配置する", on: "角度を巻き戻して複製する" },
  values: ["loop 6s", "count 96 · freq 11", "cycles 1 / loop · amp 0.315", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;

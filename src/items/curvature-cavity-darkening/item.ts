/* 窪みに汚れが溜まる質感(曲率マスク) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "curvature-cavity-darkening",
  cat: "shader-surface",
  kind: "shader",
  order: 80,
  title: "窪みに汚れが溜まる質感(曲率マスク)",
  aka: ["Curvature Cavity Darkening"],
  summary: "凹んだ所は光が届きにくく汚れも溜まり、稜線は擦れて明るくなる。曲率マップを汚れや摩耗の分布に使うと、石や金属の質感が一気に実物らしくなる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一様な石色", on: "溝は暗く汚れ、稜線は明るい" },
  values: ["loop 10s", "溝14本の石柱", "岩の塊"],
};
export default meta;

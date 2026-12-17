/* 曲率による窪みの暗さ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "curvature-cavity-darkening",
  cat: "lighting",
  kind: "shader",
  order: 2540,
  title: "曲率による窪みの暗さ",
  aka: ["Curvature Cavity Darkening"],
  summary: "凹んだ所は光が届きにくく汚れも溜まるため、曲率マップを暗さや質感の分布に使える。デモでは溝の底が暗く稜線が明るい模様として見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "曲率を無視した一様な面", on: "溝は暗く稜線は明るい" },
  values: ["loop 10s", "count 24 · freq 11", "cycles 1 / loop · amp 0.26", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;

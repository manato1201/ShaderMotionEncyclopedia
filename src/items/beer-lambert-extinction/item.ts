/* ベール・ランベルト消散則 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "beer-lambert-extinction",
  cat: "volumetrics",
  kind: "shader",
  order: 2020,
  title: "ベール・ランベルト消散則",
  aka: ["Beer-Lambert Law"],
  summary: "ベール・ランベルト則は媒質中を進む光が距離に対して指数的に減ることを示し、濃さと厚みが同じ積なら同じ暗さになる。デモでは厚みに対する減衰を、曲線状に並ぶ粒の列に置き換えて見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "線形に暗くなり不自然に切れる", on: "指数減衰で滑らかに消える" },
  values: ["loop 10s", "count 44 · freq 15", "cycles 1 / loop · amp 0.36", "#1d3557 → #457b9d → #f1faee"],
};
export default meta;

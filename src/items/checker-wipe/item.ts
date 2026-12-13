/* 市松ワイプ(格子が斜めに埋まる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "checker-wipe",
  cat: "reveal",
  kind: "shader",
  order: 1020,
  title: "市松ワイプ(格子が斜めに埋まる)",
  aka: ["Checker Wipe", "市松出現", "格子ワイプ"],
  summary: "表面を市松の格子に分け、左下から右上への斜めの順番に、偶奇で 0.2 ずらして格子を現れさせる。格子ごとに濃淡を変えると、埋まっていく過程そのものが模様になる。",
  loop: 6,
  uses: ["ui", "game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "透明度で一様に出す", on: "市松の格子を斜めに埋める" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "横の格子 8 列", "偶奇のずれ 0.2", "edge 0.08 · glow 4"],
  related: ["blinds-wipe", "mosaic-assemble", "radial-wipe-mask"],
};
export default meta;

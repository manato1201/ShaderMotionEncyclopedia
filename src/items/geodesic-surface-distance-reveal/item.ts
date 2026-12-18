/* 表面を伝う出現(測地距離ディゾルブ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "geodesic-surface-distance-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 110,
  title: "表面を伝う出現(測地距離ディゾルブ)",
  aka: ["Geodesic Distance Reveal"],
  summary: "直線距離で出現を広げると、形の向こう側など表面では遠い場所にも飛び火する。表面に沿った距離を使うと、青緑の発光する前線が結び目彫刻の管を伝って回り込み、暗い石が金色に変わりながら広がる。",
  loop: 6,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "直線距離で別の輪へ飛び火する", on: "光が表面を伝って回り込む" },
  values: ["loop 6s", "前線の幅 0.035", "表面距離=管に沿う uv", "種点から伝播"],
};
export default meta;

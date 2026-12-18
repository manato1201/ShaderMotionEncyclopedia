/* トルシェのタイル(つながる模様) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "truchet-tiles",
  cat: "shader-procedural",
  kind: "shader",
  order: 630,
  title: "トルシェのタイル(つながる模様)",
  aka: ["Truchet Tiles", "4 分円のタイル", "迷路の模様"],
  summary: "格子のセルごとに、向かい合う角を中心にした 4 分円を 2 本描き、固定シードの乱数でセルの左右を反転する。どの向きでも線は辺の中点で隣とつながるので、全体が切れ目のない曲線の迷路になる。",
  loop: 6,
  uses: ["ui", "game", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "格子の線", on: "4 分円の向きを乱数で" },
  values: ["cell 0.40 m(箱 0.25 m)", "width 0.12", "seed 3", "光 3 区間 / 6s"],
  related: ["voronoi-cells", "domain-warp", "ordered-dither"]
};
export default meta;

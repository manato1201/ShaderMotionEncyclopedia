/* デカール投影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "decal-projection",
  cat: "shader-surface",
  kind: "shader",
  order: 1120,
  title: "デカール投影",
  aka: ["Decal Projection", "Projected Decal", "投影デカール"],
  summary:
    "絵を箱の投影機から壁・床・物に貼り付ける。角を回り込み、段差を乗り越えて、表面の形に沿って絵が付く。弾痕・落書き・汚れの定番。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "explanatory"],
  compare: { off: "平らな板が物に刺さる", on: "角と物を回り込んで貼り付く" },
  values: [
    "loop 6s",
    "不透明度 0.92",
    "縁のぼかし 0.18",
    "投影先 6 メッシュ",
  ],
  related: ["interior-mapping", "triplanar-mapping", "planar-projected-shadows", "alpha-test-cutout"],
};
export default meta;

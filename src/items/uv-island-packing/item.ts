/* UV島のパッキング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "uv-island-packing",
  cat: "geometryproc",
  kind: "shader",
  order: 2160,
  title: "UV島のパッキング",
  aka: ["UV Island Packing"],
  summary: "展開した島々を回転・配置してテクスチャ領域の空きを減らし、解像度の無駄を抑える。デモではばらばらの島が回転しながら矩形の中へ隙間を減らして詰まっていく様子として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "空きの多い配置", on: "隙間を詰めた配置" },
  values: ["loop 4s", "count 41 · freq 4", "cycles 4 / loop · amp 0.53", "#606c38 → #dda15e → #fefae0"],
};
export default meta;

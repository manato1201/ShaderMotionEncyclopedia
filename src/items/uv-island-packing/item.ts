/* UV島の詰め込み配置(パッキング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "uv-island-packing",
  cat: "shader-procedural",
  kind: "shader",
  order: 660,
  title: "UV島の詰め込み配置(パッキング)",
  aka: ["UV Island Packing"],
  summary: "展開した UV 島を回転・配置してテクスチャ領域の空きを減らすと、解像度の無駄が減る。デモは木箱と樽で、詰めた配置と空きの多い配置の鮮明さを比べる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "空きの多い配置・ぼやけと伸び", on: "隙間を詰めた配置・全ての面が鮮明" },
  values: ["loop 4s", "アトラス使用率 86% / 18%", "テクセル密度を全面でそろえる"],
};
export default meta;

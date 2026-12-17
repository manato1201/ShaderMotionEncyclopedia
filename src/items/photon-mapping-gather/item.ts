/* フォトンマッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "photon-mapping-gather",
  cat: "lighting",
  kind: "shader",
  order: 2670,
  title: "フォトンマッピング",
  aka: ["Photon Mapping"],
  summary: "光源側から光子を追うと、集光や狭い隙間への光のように視点側から探しにくい経路も拾える。デモでは点の集まりの密度が明るさになる様子として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "光子の分布がない", on: "密度で決まる明るさ" },
  values: ["loop 5s", "count 81 · freq 4", "cycles 1 / loop · amp 0.34", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;

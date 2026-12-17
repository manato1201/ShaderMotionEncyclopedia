/* 空間的整合(出入り方向の一致) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spatial-consistency-direction",
  cat: "uimotion",
  kind: "motion",
  order: 2020,
  title: "空間的整合(出入り方向の一致)",
  aka: ["Spatial Consistency"],
  summary: "進むときは一方向へ、戻るときは逆方向へ動くことで、画面同士の位置関係が頭の中に残る。デモでは要素が同じ経路を一方向に辿り続ける様子で、方向の一貫性として見せる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "出入り方向が毎回ばらばら", on: "往復が同じ軸で逆向き" },
  values: ["loop 5s", "count 19 · freq 4", "cycles 2 / loop · amp 0.23", "#0f766e → #5eead4 → #facc15"],
};
export default meta;

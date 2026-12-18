/* 対称模様(壁紙パターン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wallpaper-symmetry-groups",
  cat: "shader-procedural",
  kind: "shader",
  order: 740,
  title: "対称模様(壁紙パターン)",
  aka: ["Wallpaper Pattern", "平面対称群"],
  summary: "小さな原画を鏡映と回転で複製すると、性格の違う全面模様が生まれる。壁一面のパターンで、onでは花のモチーフが対称に並んで継ぎ目なく広がり、offでは同じモチーフが向きも位置もばらばらに散らかる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "対称性のないモチーフの散らかり", on: "鏡映と回転で広がる全面模様" },
  values: ["loop 4s", "鏡映+4回回転(p4m風)", "タイル 6×3.4相当"],
};
export default meta;

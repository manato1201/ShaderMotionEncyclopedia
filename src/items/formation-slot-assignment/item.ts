/* 隊形スロットの割り当て — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "formation-slot-assignment",
  cat: "array",
  kind: "motion",
  order: 2260,
  title: "隊形スロットの割り当て",
  aka: ["Formation Slot Assignment"],
  summary: "近い席へ割り当てると要素同士の経路の交差が減り、隊形の移り変わりが読みやすくなる。デモでは割り当て方で経路の交差の数が変わる様子として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "遠い席へ交差して移動", on: "近い席へ交差なく移動" },
  values: ["loop 6s", "count 48 · freq 6", "cycles 2 / loop · amp 0.35", "#7209b7 → #4cc9f0 → #f7f7f7"],
};
export default meta;

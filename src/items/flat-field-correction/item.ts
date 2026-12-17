/* フラットフィールド補正(周辺光量の校正) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flat-field-correction",
  cat: "screen",
  kind: "shader",
  order: 2290,
  title: "フラットフィールド補正(周辺光量の校正)",
  aka: ["Flat-Field Correction"],
  summary: "何も無い均一な面の像には光学系のむらだけが写るので、それで割ると本来の明るさが戻る。デモでは勾配の板として、均一な明るさへ整う考え方をなぞらえる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "周辺が暗くむらがある", on: "割り算で均一に戻る" },
  values: ["loop 8s", "count 60 · freq 13", "cycles 1 / loop · amp 0.54", "#606c38 → #dda15e → #fefae0"],
};
export default meta;

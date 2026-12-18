/* 構造色(角度で色が変わる蝶の羽) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "photonic-crystal-bandgap",
  cat: "shader-surface",
  kind: "shader",
  order: 250,
  title: "構造色(角度で色が変わる蝶の羽)",
  aka: ["Structural Color", "フォトニック結晶"],
  summary: "屈折率の周期構造は特定の波長だけを反射するため、色素がなくても見る角度で色が変わる構造色になる。蝶の羽にonで干渉の色を付けると羽ばたきに合わせて青から紫・緑へ移り、offの色素の色では角度が変わっても同じ青のままである。",
  loop: 4,
  uses: ["product", "game"],
  impressions: ["immersive", "soft"],
  compare: { off: "色素で決まる一定の色", on: "角度で移る構造色" },
  values: ["loop 4s", "干渉 IOR 1.6 · 膜厚 220〜520nm", "羽ばたき 2回"],
};
export default meta;

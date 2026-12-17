/* 輝度の重み付け — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rec709-luminance-weights",
  cat: "colorscience",
  kind: "shader",
  order: 2030,
  title: "輝度の重み付け",
  aka: ["Relative Luminance (Rec. 709)"],
  summary: "緑は明るさへ大きく寄与し青は小さいため、単純平均とは順位が変わる。デモでは棒の列の高さの違いとして、色ごとの寄与の差をなぞらえる。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "RGB平均では青の寄与を過大に見積もる", on: "重み付けで知覚に近い灰色になる" },
  values: ["loop 6s", "count 26 · freq 9", "cycles 3 / loop · amp 0.27", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;

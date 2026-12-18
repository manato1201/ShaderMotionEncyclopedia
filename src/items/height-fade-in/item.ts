/* 高さで薄れて現れる(柔らかい境目) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "height-fade-in",
  cat: "shader-sf",
  kind: "shader",
  order: 130,
  title: "高さで薄れて現れる(柔らかい境目)",
  aka: ["Height Fade In", "下から薄れて", "グラデーション出現"],
  summary: "高さごとに透明度を変え、下は濃く上は薄い帯を、境目をぼかしたまま上へ進める。切り口のない柔らかい出現で、霧の中から形が浮かぶような見え方になる。",
  loop: 6,
  uses: ["film", "ui", "product"],
  impressions: ["soft", "dreamy"],
  compare: { off: "透明度で一様に出す", on: "高さの帯で薄れて現れる" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "ぼかしの幅 0.35", "境目の明るさ 1.2", "切り口なし(透明度のみ)"],
  related: ["height-grow", "clip-plane-reveal", "curtain-open-reveal"]
};
export default meta;

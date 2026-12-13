/* フラットシェーディング(面ごとの法線) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flat-shading-facets",
  cat: "lighting",
  kind: "shader",
  order: 1070,
  title: "フラットシェーディング(面ごとの法線)",
  aka: ["Flat Shading", "面法線", "ローポリ"],
  summary: "画素位置の微分から面の法線を求め、拡散と鏡面を1つの面で均一にする(環境光の空グラデーションだけは面内でも滑らかに変わる)。滑らかな法線を捨てることで、多面体の切り子のような硬い面の集まりとして形が読める。",
  loop: 8,
  uses: ["game", "ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "滑らかな法線", on: "面の法線(微分から求める)" },
  values: ["N = normalize(dFdx(P) × dFdy(P))", "spec 0.50", "ambient 0.30", "回転台 8s / 1 周"],
  related: ["gouraud-vertex-lighting", "toon-ramp", "lambert-diffuse"],
};
export default meta;

/* 確率的アルファ(ハッシュで画素を間引く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stochastic-alpha-hash",
  cat: "surface",
  kind: "shader",
  order: 1090,
  title: "確率的アルファ(ハッシュで画素を間引く)",
  aka: ["Stochastic Alpha", "Hashed Alpha", "スクリーンドア"],
  summary: "透明度の割合だけ画素を残し、残すかどうかを画素ごとのハッシュで決める。残した画素は不透明として深度を書けるので、重なり順の破綻を抑えて透け感を出せる(素材は transparent: true のまま)。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["explanatory", "tense"],
  compare: { off: "半透明で重ねる", on: "ハッシュで画素を間引く" },
  values: ["alpha 0.15→0.90(横)", "ハッシュは画面座標", "深度書き込みあり"],
  related: ["alpha-test-cutout", "ordered-dither", "dissolve"],
};
export default meta;

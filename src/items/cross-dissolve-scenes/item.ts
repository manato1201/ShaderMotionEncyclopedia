/* クロスディゾルブ(重ねて溶かす) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cross-dissolve-scenes",
  cat: "transition",
  kind: "motion",
  order: 1010,
  title: "クロスディゾルブ(重ねて溶かす)",
  aka: ["Cross Dissolve", "ディゾルブ", "オーバーラップ"],
  summary: "前の場面を薄くしながら次の場面を重ねて濃くし、2つの絵が一瞬だけ同居するつなぎ方。場所や時間の近さを感じさせるので、回想や並行する出来事の往復に向く。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "2つの場面を重ねて溶かす" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "混合比 mix は 0→1(ease inOutCubic)",
    "入れ替えの中心 3.0s / 8.0s",
    "不透明度 A = 1-mix、B = mix",
  ],
  related: ["fade-to-black", "morph-transition", "blur-transition"],
};
export default meta;

/* PBRマテリアル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pbr-material",
  cat: "shader-light",
  kind: "shader",
  order: 440,
  title: "PBRマテリアル",
  aka: ["Physically Based Rendering", "物理ベースレンダリング", "GGX"],
  summary:
    "粗さと金属度で反射の広がりと色を決める物理ベースの材質。同じ形でも、磨いた金属・粗い金属・陶器・ゴムが光の当たり方だけで見分けられるようになる。",
  loop: 8,
  uses: ["product", "game", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "一様な拡散反射だけ", on: "粗さ・金属度で変わる反射" },
  values: [
    "loop 8s",
    "粗さ 金0.06・粗金属0.08〜0.88・陶器0.28・ゴム0.92",
    "金属度 0 / 1",
    "GGX 分布・フレネル F0 0.04",
    "環境反射は解析近似",
  ],
};
export default meta;

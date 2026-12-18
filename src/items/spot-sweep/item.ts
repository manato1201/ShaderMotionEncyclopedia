/* スポットの走査 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spot-sweep",
  cat: "shader-light",
  kind: "shader",
  order: 590,
  title: "スポットの走査",
  aka: ["Spotlight Sweep", "サーチライト", "順番に照らす"],
  summary: "舞台全体を暗く落とし、狭いスポットライトを並んだ物へ順に移していく。明るいところへ目が向くので、光が動くだけで見る順番を決められる。移る・留まるを繰り返すと、1 つずつ紹介する間ができる。",
  loop: 10,
  uses: ["product", "film", "ui"],
  impressions: ["tense", "explanatory"],
  compare: { off: "全体を照らす", on: "狭いスポットが順に照らす" },
  values: ["スポット 9° · penumbra 0.45", "移る 0.45s · 留まる 0.8s", "往復 8 か所 × 1.25s = 10s", "環境光 30% · キー 6%"],
  related: ["light-reveal", "sun-arc-shadow", "rack-focus"]
};
export default meta;

/* つながる順に組み上がる橋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "topological-connection-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 320,
  title: "つながる順に組み上がる橋",
  aka: ["Topological Connection Reveal"],
  summary: "橋脚から主塔、ケーブル、橋桁、照明へと、支える部品から順に現れると組み立ての理屈が読める。接続関係の順序で見せる出現演出。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "全部品が同時に現れる", on: "支える順に組み上がる" },
  values: ["loop 5s", "橋桁 9分割", "両端から中央へ"],
};
export default meta;

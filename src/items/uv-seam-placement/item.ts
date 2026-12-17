/* UV継ぎ目の配置 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "uv-seam-placement",
  cat: "geometryproc",
  kind: "shader",
  order: 2140,
  title: "UV継ぎ目の配置",
  aka: ["UV Seam Placement"],
  summary: "三次元表面を平面へ開くために切れ目を入れ、目立たない場所へ継ぎ目を寄せて歪みと継ぎ目の見え方を両立させる。デモでは球の表面に切れ目が入り、そこから平面へ開いていく様子として見せる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "切れ目のない閉じた表面", on: "継ぎ目から開いた展開図" },
  values: ["loop 8s", "count 27 · freq 16", "cycles 2 / loop · amp 0.43", "#9b5de5 → #f15bb5 → #fee440"],
};
export default meta;

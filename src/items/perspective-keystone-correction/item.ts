/* 台形補正(ホモグラフィ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "perspective-keystone-correction",
  cat: "screen",
  kind: "shader",
  order: 2090,
  title: "台形補正(ホモグラフィ)",
  aka: ["Keystone Correction"],
  summary: "斜めから撮った長方形は台形になるが、四隅の対応から変換を求めれば正面の形に戻せる。デモでは格子模様の板として、台形から長方形へ写し直す考え方をなぞらえる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "台形に潰れた像", on: "長方形へ写し直される" },
  values: ["loop 8s", "count 40 · freq 4", "cycles 1 / loop · amp 0.34", "#606c38 → #dda15e → #fefae0"],
};
export default meta;

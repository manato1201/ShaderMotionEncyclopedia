/* ラプラシアン表面編集 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "laplacian-surface-editing",
  cat: "deform",
  kind: "shader",
  order: 2080,
  title: "ラプラシアン表面編集",
  aka: ["Laplacian Surface Editing"],
  summary: "頂点と隣接頂点平均との差である微分座標を保ちながら、ハンドル位置だけを動かして全体を解き直す。デモでは取っ手を引くと、細部の凹凸を保ったまま全体が滑らかに追従する様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "編集前の表面", on: "細部を保って曲がった表面" },
  values: ["loop 4s", "count 86 · freq 13", "cycles 3 / loop · amp 0.28", "#f2cc8f → #3d405b → #81b29a"],
};
export default meta;

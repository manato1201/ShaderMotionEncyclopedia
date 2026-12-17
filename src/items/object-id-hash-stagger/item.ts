/* 個体IDのハッシュによる決定論的な順序 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "object-id-hash-stagger",
  cat: "reveal",
  kind: "shader",
  order: 2110,
  title: "個体IDのハッシュによる決定論的な順序",
  aka: ["Object ID Hash Stagger"],
  summary: "識別子から時刻を導くと、要素が増減しても既存の要素の順序が変わらない。再実行しても同じ順序になるため、調整や検証がしやすい。デモではばらばらの順序で現れる要素の群れと、再実行で同じ順序になる様子として見せる。",
  loop: 4,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "全要素が同時に出る群れ", on: "ばらつくが再現する順序" },
  values: ["loop 4s", "count 54 · freq 5", "cycles 3 / loop · amp 0.15", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;

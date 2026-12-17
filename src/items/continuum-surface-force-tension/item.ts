/* CSF表面張力モデル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "continuum-surface-force-tension",
  cat: "flow",
  kind: "shader",
  order: 2190,
  title: "CSF表面張力モデル",
  aka: ["Continuum Surface Force"],
  summary: "CSFモデルは表面張力を界面の曲率と法線から求め、界面付近のセルへ体積力として配ることで液滴を丸く保つ。デモでは歪んだ液滴が球へ戻る様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "張力がなく液滴が崩れる", on: "曲率の力で丸く戻る" },
  values: ["loop 8s", "count 53 · freq 15", "cycles 3 / loop · amp 0.18", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;

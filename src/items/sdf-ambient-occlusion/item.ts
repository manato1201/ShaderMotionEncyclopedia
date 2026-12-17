/* 距離場の環境遮蔽 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-ambient-occlusion",
  cat: "sdf",
  kind: "shader",
  order: 2170,
  title: "距離場の環境遮蔽",
  aka: ["SDF Ambient Occlusion"],
  summary: "隅や窪みでは距離が伸びず、開けた面では距離がそのまま伸びる。デモでは球の表面の模様として、窪みの暗さが深さで変わる考え方をなぞらえる。",
  loop: 6,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "窪みも開けた面も同じ明るさ", on: "窪みほど暗くなる" },
  values: ["loop 6s", "count 35 · freq 12", "cycles 2 / loop · amp 0.54", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;

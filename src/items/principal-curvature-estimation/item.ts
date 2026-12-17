/* 主曲率の推定と可視化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "principal-curvature-estimation",
  cat: "geometryproc",
  kind: "shader",
  order: 2240,
  title: "主曲率の推定と可視化",
  aka: ["Principal Curvature"],
  summary: "各点で曲がりが最大・最小になる二方向とその曲率を求め、稜線や鞍部を色で示す。デモでは面の色が曲率の符号で分かれ、山・谷・鞍部が見分けられる様子として見せる。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "一様な色の表面", on: "曲率で色分けされた表面" },
  values: ["loop 8s", "count 17 · freq 12", "cycles 4 / loop · amp 0.53", "#606c38 → #dda15e → #fefae0"],
};
export default meta;

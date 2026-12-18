/* 六方向の環境光(アンビエントキューブ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ambient-cube-six-direction",
  cat: "shader-light",
  kind: "shader",
  order: 20,
  title: "六方向の環境光(アンビエントキューブ)",
  aka: ["Ambient Cube"],
  summary: "環境光を±X・±Y・±Zの六色で持つと、窓側は青く壁側は暖かくといった方向性のある回り込みを、法線の成分の二乗で混ぜるだけで安く表せる。室内の像や球の面の向きごとに色味が移る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "上下だけの環境色", on: "六方向で変わる色味" },
  values: ["loop 6s", "6方向の色", "法線成分の二乗で混合"],
};
export default meta;

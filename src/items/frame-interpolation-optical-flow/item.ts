/* オプティカルフロー補間(中間フレーム生成) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frame-interpolation-optical-flow",
  cat: "motion-special",
  kind: "motion",
  order: 40,
  title: "オプティカルフロー補間(中間フレーム生成)",
  aka: ["Frame Interpolation", "Optical Flow"],
  summary: "物体がどこへ動いたかを推定して半分だけ進めると、存在しなかった中間の瞬間が作れる。デモは推定そのものではなく、onでは連続時刻の姿勢に直前2姿勢を薄く重ね、offの8fps量子化と比べる。",
  loop: 6,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "低フレームレートでカクつく", on: "中間の姿勢が補われて滑らか" },
  values: ["loop 6s", "元 8fps → 補間 24fps相当", "中間像 2体"],
};
export default meta;

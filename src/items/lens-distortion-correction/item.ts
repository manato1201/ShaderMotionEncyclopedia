/* レンズ歪み補正 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lens-distortion-correction",
  cat: "screen",
  kind: "shader",
  order: 2080,
  title: "レンズ歪み補正",
  aka: ["Lens Distortion Correction"],
  summary: "樽型に曲がった直線は、中心からの距離に応じた倍率で座標を引き直すとまっすぐに戻る。デモでは格子模様の板として、逆写像で直線に戻す考え方をなぞらえる。",
  loop: 6,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "直線が樽型に曲がる", on: "逆写像で直線に戻る" },
  values: ["loop 6s", "count 27 · freq 12", "cycles 4 / loop · amp 0.27", "#10002b → #9d4edd → #e0aaff"],
};
export default meta;

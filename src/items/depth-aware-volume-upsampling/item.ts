/* 深度考慮の体積アップサンプリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-aware-volume-upsampling",
  cat: "volumetrics",
  kind: "shader",
  order: 2290,
  title: "深度考慮の体積アップサンプリング",
  aka: ["Depth-Aware Upsampling"],
  summary: "体積光は低解像度で計算して引き伸ばすことが多く、その際に深度が近い画素同士だけを混ぜて輪郭の漏れを防ぐ。デモでは物体の輪郭を境に光が漏れない様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "単純拡大で輪郭から光が漏れる", on: "深度で選んで漏れを防ぐ" },
  values: ["loop 5s", "count 55 · freq 12", "cycles 4 / loop · amp 0.36", "#0b3d5c → #1b9aaa → #f4f1de"],
};
export default meta;

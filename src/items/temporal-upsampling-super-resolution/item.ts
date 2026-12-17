/* 時間的アップサンプリングと超解像 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "temporal-upsampling-super-resolution",
  cat: "sampling",
  kind: "shader",
  order: 2280,
  title: "時間的アップサンプリングと超解像",
  aka: ["Temporal Upsampling / Super Resolution"],
  summary: "毎フレーム少しずれた低解像度の絵を高解像度の格子へ位置合わせして集めると、単体では無い細部が現れる。デモでは格子模様の板として、履歴の蓄積で細部が埋まる考え方をなぞらえる。",
  loop: 6,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "低解像度のまま粗い", on: "履歴の蓄積で細部が復元される" },
  values: ["loop 6s", "count 47 · freq 8", "cycles 4 / loop · amp 0.47", "#10002b → #9d4edd → #e0aaff"],
};
export default meta;

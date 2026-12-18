/* 流れる模様(フローノイズ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flow-noise-advected",
  cat: "shader-procedural",
  kind: "shader",
  order: 150,
  title: "流れる模様(フローノイズ)",
  aka: ["Flow Noise"],
  summary: "勾配ベクトルを時間で回すノイズは、模様がスクロールせずその場で渦を巻くように変形し続ける。煙・雲・水面のうねりに向く。デモは水盤の水面で見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "静止した模様", on: "模様が渦を巻いて流れ続ける" },
  values: ["loop 6s", "勾配の回転 360° / loop", "4 オクターブ"],
};
export default meta;

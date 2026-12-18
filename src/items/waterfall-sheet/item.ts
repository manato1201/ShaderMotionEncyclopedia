/* 滝のシート(流れる縦の筋の幕) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "waterfall-sheet",
  cat: "shader-weather",
  kind: "shader",
  order: 420,
  title: "滝のシート(流れる縦の筋の幕)",
  aka: ["Waterfall Sheet", "滝", "水の幕"],
  summary: "滝は、縦に流れる筋を描いた半透明の幕を、岩肌に沿って曲げて置くと作れる。筋を下へ流し、端を薄くすると、量感のある水の落下に見える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "bold", "calm"],
  compare: { off: "止まった半透明の幕", on: "筋が下へ流れる幕" },
  values: ["幕 1.5 × 2.5m · 筋 90 列", "流れ 0.83 周/s(6s で 5 周) · 透明度 最大 0.98", "上端の曲がり 0.55m · 下端 0.25m", "筋の色 #cfeef2"],
  related: ["water-ripple-rings", "particle-fountain", "flow-map", "particle-rain"]
};
export default meta;

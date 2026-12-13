/* 乱流の大理石(縞をノイズでゆがめる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "turbulence-marble",
  cat: "procedural",
  kind: "shader",
  order: 1050,
  title: "乱流の大理石(縞をノイズでゆがめる)",
  aka: ["Marble", "Turbulence", "マーブル模様"],
  summary: "まっすぐな縞模様の位相にノイズを足すと、縞が流れのようにゆがんで大理石の脈になる。模様そのものではなく、座標や位相をゆがめるのが要点。",
  loop: 8,
  uses: ["product", "film", "ui"],
  impressions: ["dreamy", "calm"],
  compare: { off: "まっすぐな縞", on: "縞を乱流でゆがめる" },
  values: ["縞 sin((x+y)×3 + 乱流×7)", "乱流 4 オクターブ", "scale 1.8", "8s ループ"],
  related: ["billow-noise", "fbm-terrain-height", "domain-warp"],
};
export default meta;

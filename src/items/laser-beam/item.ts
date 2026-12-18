/* レーザービーム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "laser-beam",
  cat: "shader-sf",
  kind: "shader",
  order: 170,
  title: "レーザービーム",
  aka: ["Laser Beam", "レーザー", "光線"],
  summary: "細い円柱に芯の白さと縁の色の減衰を与え、加算で重ねて光の線にする。着弾点の閃光と細かな明滅を足すと、装置から目標までまっすぐ伸びるレーザービームに見える。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "発射していない", on: "光の線が目標を焼く" },
  values: ["loop 4s", "芯は白・縁は #ff3355", "明滅 8 cycles/loop", "着弾点の閃光つき", "加算合成"],
  related: ["laser-beam-sweep", "glow-pulse-light", "bloom-threshold"]
};
export default meta;

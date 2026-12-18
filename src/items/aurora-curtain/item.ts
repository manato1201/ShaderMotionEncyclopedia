/* オーロラのカーテン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aurora-curtain",
  cat: "shader-weather",
  kind: "shader",
  order: 30,
  title: "オーロラのカーテン",
  aka: ["Aurora", "オーロラ", "カーテン状の光"],
  summary:
    "縦に伸びる細い筋を横方向に並べ、下端の波と高さ方向の減衰を掛けて光の幕にする。下は緑、上へ行くほど紫に寄せると、夜空で揺れるオーロラのカーテンに見える。",
  loop: 8,
  uses: ["film", "game", "ui"],
  impressions: ["dreamy", "calm"],
  compare: { off: "暗い空", on: "縦に揺れる緑のカーテン" },
  values: [
    "loop 8s",
    "縦筋 rayFreq 140 · sin の重ね",
    "下端の波 amp 0.10 + 0.05 · 横周期 2 / 5",
    "高さ減衰 exp(−3.4h)",
    "intensity 1.6",
    "下 #26ff8c → 中 #3fd8c7 → 上 #8a5cff",
  ],
  related: ["plasma-sine", "dissolve"]
};
export default meta;

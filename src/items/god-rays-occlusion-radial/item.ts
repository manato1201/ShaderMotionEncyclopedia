/* ゴッドレイ(遮蔽マスクの放射集積) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "god-rays-occlusion-radial",
  cat: "screen",
  kind: "shader",
  order: 2190,
  title: "ゴッドレイ(遮蔽マスクの放射集積)",
  aka: ["God Rays"],
  summary: "木漏れ日の筋は、遮蔽物の隙間を通った光だけが伸びることで生まれる。デモでは放射状に開く要素として、隙間の方向へ伸びる筋をなぞらえる。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "光源の周りが均一に明るい", on: "隙間の方向へ筋が伸びる" },
  values: ["loop 8s", "count 90 · freq 15", "cycles 3 / loop · amp 0.24", "#606c38 → #dda15e → #fefae0"],
};
export default meta;

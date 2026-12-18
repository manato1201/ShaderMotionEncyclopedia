/* ゴッドレイ(木漏れ日の光の筋) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "god-rays-occlusion-radial",
  cat: "shader-weather",
  kind: "shader",
  order: 130,
  title: "ゴッドレイ(木漏れ日の光の筋)",
  aka: ["God Rays"],
  summary: "朝の森では、木々の隙間を通った太陽光だけが筋になって地面へ届く。筋は光源から放射し、遮蔽物の影の方向では途切れ、筋の中では塵が光る。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "均一に明るいだけ", on: "隙間の方向へ光の筋が伸びる" },
  values: ["loop 8s", "shafts 5", "dust 220"],
};
export default meta;

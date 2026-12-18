/* CRTエフェクト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "crt-effect",
  cat: "shader-post",
  kind: "shader",
  order: 110,
  title: "CRTエフェクト",
  aka: ["CRT Effect", "ブラウン管", "走査線"],
  summary: "ブラウン管テレビの画面は、横の走査線、RGB の蛍光体の縦縞、ガラスの湾曲、隅の暗さでできている。映像を少し歪ませて色をずらし、明るい部分をにじませると、レトロゲームや古い放送の質感になる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["bold", "tense"],
  compare: { off: "きれいなフラット画面", on: "走査線と湾曲のあるブラウン管" },
  values: ["loop 6s", "走査線 約121周期/画面高さ", "RGB 縞 約239周期/画面幅", "湾曲 0.12", "ロールバー 6s に 2 本"],
  related: ["film-grain", "vignette", "hologram-scan"]
};
export default meta;

/* レンズ歪み補正（樽型に曲がった直線を戻す） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lens-distortion-correction",
  cat: "shader-post",
  kind: "shader",
  order: 290,
  title: "レンズ歪み補正（樽型に曲がった直線を戻す）",
  aka: ["Lens Distortion Correction"],
  summary: "広角レンズで撮ると建物の直線が樽型に曲がる。中心からの距離に応じた倍率で座標を引き直すと直線がまっすぐに戻る様子を、同一建物の上で補正の境目を横切らせて比べる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全体が樽型に曲がっている", on: "境目の右が補正後（直線に戻る）" },
  values: ["歪み係数 k1 = -0.32", "補正は半径の 3 次式", "建物が画面いっぱい"],
};
export default meta;

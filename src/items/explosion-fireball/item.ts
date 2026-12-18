/* 爆発の火球 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "explosion-fireball",
  cat: "shader-vfx",
  kind: "shader",
  order: 80,
  title: "爆発の火球",
  aka: ["Explosion", "火球", "爆発", "ファイアボール"],
  summary:
    "閃光のあと、炎の球が膨らんでキノコ状に立ち上がり、煙に変わって消えていく。半径の成長、ノイズで崩れる輪郭、白から赤への温度の色、地面を走る衝撃波で作る。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "爆発前の静かな置き場", on: "膨らむ火球と煙" },
  values: [
    "loop 6s",
    "火球の大きさ blastSize 1.00",
    "煙の濃さ smokeAmt 0.80",
    "閃光 ph 0.085 · 膨張は指数で速く",
    "衝撃波 地面を放射",
  ],
  related: ["explosion-debris", "smoke-rise"],
};
export default meta;

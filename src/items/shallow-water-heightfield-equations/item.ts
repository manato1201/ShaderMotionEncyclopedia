/* 水面の波と岸での反射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shallow-water-heightfield-equations",
  cat: "shader-weather",
  kind: "shader",
  order: 330,
  title: "水面の波と岸での反射",
  aka: ["Shallow Water Equations"],
  summary: "池に石を落とすと波紋が広がり、岸で跳ね返って戻ってくる。反射した波と新しい波が重なって干渉する様子を、鏡像の波源を足す解析的な近似で作る(浅水方程式そのものの数値計算ではない)。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "波が岸で消えてしまう", on: "波が岸で反射して干渉する" },
  values: ["池 5.6×3.8m", "波の速さ 約 0.95m/s", "石は 2 秒ごとに落ちる"],
};
export default meta;

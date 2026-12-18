/* ブラックホール — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "black-hole",
  cat: "shader-sf",
  kind: "shader",
  order: 10,
  title: "ブラックホール",
  aka: ["Black Hole", "降着円盤", "事象の地平面", "重力レンズ"],
  summary:
    "真っ黒な円のまわりを、光る降着円盤が回り、円盤の向こう側が重力で曲げられて上下にも見える。星空を中心へ引き込む歪みと、円盤の回転する筋、手前側の暗い影で作る。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["immersive", "bold"],
  compare: { off: "ただの星空", on: "円盤をまとったブラックホール" },
  values: [
    "loop 10s",
    "円盤の明るさ diskGlow 1.50",
    "黒い円の半径 holeRadius 0.16",
    "円盤 回転 2周/loop",
    "ドップラー 左側が明るい",
  ],
  related: ["portal-push", "star-warp"],
};
export default meta;

/* 万華鏡 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kaleidoscope-mirror",
  cat: "shader-post",
  kind: "shader",
  order: 1270,
  title: "万華鏡",
  aka: ["Kaleidoscope", "鏡の折り返し", "対称模様"],
  summary: "絵の座標を角度のくさび形に折り返して鏡像を繰り返し、放射対称の模様を作る。折り返しの中心をゆっくり回すと、模様が絶えず組み替わり続ける。",
  loop: 12,
  uses: ["ui", "film", "product"],
  impressions: ["dreamy", "immersive", "soft"],
  compare: { off: "元の夕景を円く切り抜く", on: "鏡で折り返した対称模様" },
  values: ["くさび 12 枚", "回転 12s / 1 周", "写す中心は絵の (0.55, 0.46)", "amount 1.0"],
  related: ["condensation-mirror", "periodic-tileable-noise", "wang-tiles-edge-matching"],
};
export default meta;

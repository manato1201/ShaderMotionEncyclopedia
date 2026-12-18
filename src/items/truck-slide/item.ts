/* 横移動(トラック) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "truck-slide",
  cat: "motion-camera",
  kind: "motion",
  order: 380,
  title: "横移動(トラック)",
  aka: ["Truck Shot", "横移動ショット", "平行移動"],
  summary:
    "カメラの向きを変えずに、横へ平行に滑らせる。見る点も同じだけ移すので視線の方向は一定のままで、手前の物ほど画面の中で大きくずれ、奥の物ほど少ししかずれない視差が出る。",
  loop: 6,
  uses: ["film", "game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "固定", on: "カメラが横へ平行移動" },
  values: [
    "横移動 ±1.6(全行程 3.2)",
    "FOV 42°(固定)",
    "手前 z=3・距離 5.0 / 奥 z=-5・距離 13.0",
    "最大の見かけのずれ 手前 17.7°・奥 7.0°・差 10.7°",
    "画面上のずれの比 13/5 = 2.6 倍(角度の比ではない)",
    "6s で cos の往復",
  ],
  related: ["dolly-zoom"]
};
export default meta;

/* レールカメラ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rail-camera",
  cat: "motion-camera",
  kind: "motion",
  order: 290,
  title: "レールカメラ",
  aka: ["Rail Camera", "レール撮影", "ドリー移動"],
  summary:
    "カメラを決まった軌道(レール)に沿って滑らかに移動させ、被写体を見続けると、映画のような寄りと回り込みが安定して得られる。デモは俯瞰で弧状レールとドリー台車の撮影カメラ、残像、視野コーンを見せ、軌道と移動方向が分かるようにする。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["calm", "immersive"],
  compare: { off: "固定カメラ", on: "レールに沿って回り込む" },
  values: [
    "loop 8s",
    "軌道 半径 5.2→3.4",
    "回り込み 70°",
    "緩急 easeInOut",
    "注視点 人物",
  ],
  related: ["dolly-zoom", "walk-cycle-bob"]
};
export default meta;

/* タイムストップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "time-stop",
  cat: "motion-special",
  kind: "motion",
  order: 240,
  title: "タイムストップ",
  aka: ["Time Stop", "時間停止", "時止め"],
  summary:
    "落ちてくる物や飛んでいる物を空中でぴたりと止め、色を冷たく落とすと、時間そのものが止まったように見える。止まる直前の速さと、再開した瞬間の落下の対比が効果の芯。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "bold"],
  compare: { off: "落ち続ける", on: "空中で止まる" },
  values: [
    "loop 6s",
    "停止 2.2s",
    "落下物 球3・羽根",
    "停止中 色温度低下",
    "再開 落下継続",
  ],
  related: ["slow-motion-time-scale", "bullet-time-camera-decoupling"]
};
export default meta;

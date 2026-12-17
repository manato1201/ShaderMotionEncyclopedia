/* 速度バッファによるモーションブラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-blur-velocity-gather",
  cat: "screen",
  kind: "shader",
  order: 2040,
  title: "速度バッファによるモーションブラー",
  aka: ["Velocity Buffer Motion Blur"],
  summary: "各画素がどちらへどれだけ動いたかを知り、その線分上から色を集めると動きの尾ができる。デモでは道を進む物体の移動として、速度方向への集積をなぞらえる。",
  loop: 8,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "止まった絵のまま", on: "速度方向へ色が伸びる" },
  values: ["loop 8s", "count 55 · freq 5", "cycles 4 / loop · amp 0.39", "#ff6b35 → #004e89 → #f7c548"],
};
export default meta;

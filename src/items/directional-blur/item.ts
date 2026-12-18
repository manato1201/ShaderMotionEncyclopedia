/* 方向ブラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "directional-blur",
  cat: "shader-post",
  kind: "shader",
  order: 120,
  title: "方向ブラー",
  aka: ["Directional Blur", "モーションブラー", "方向ぼかし"],
  summary: "決めた方向に沿ってだけ画素を平均するぼかし。横へ流れる筋ができ、速く動く物やカメラが振れた瞬間の残像に見える。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "immersive"],
  compare: { off: "ぼかしなし", on: "横方向へ流れる筋" },
  values: ["loop 6s", "読む点 17 点・一直線", "長さ length 42px", "角度 angle 0°(横)", "絵 384 × 240"],
  related: ["box-blur", "gaussian-blur", "radial-blur"]
};
export default meta;

/* 壁登り — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wall-climb",
  cat: "motion-character",
  kind: "motion",
  order: 340,
  title: "壁登り",
  aka: ["Wall Climb", "クライミング", "壁のぼり"],
  summary:
    "手と足を交互に壁の出っ張りへ掛け、体を壁に寄せたまま少しずつ上る。手が届いた後に体重を移す順序と、壁に張り付く前傾が登っている感じを作る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["brisk", "tense"],
  compare: { off: "滑り落ちる", on: "手足を交互に登る" },
  values: [
    "loop 6s",
    "登高 1.6",
    "手足 4 点を交互",
    "周期 1.5s/手",
    "前傾 18°",
  ],
  related: ["jump-arc", "walk-cycle-bob"]
};
export default meta;

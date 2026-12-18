/* 放物運動(投げた物の軌跡) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "projectile-motion",
  cat: "motion-physics",
  kind: "motion",
  order: 230,
  title: "放物運動(投げた物の軌跡)",
  aka: ["Projectile Motion", "放物線", "斜方投射"],
  summary: "斜めに投げた球は、水平には等速、垂直には重力で加速しながら進む。二つの運動を重ねると軌跡は放物線になり、到達距離と頂点は初速と角度だけで決まる。",
  loop: 4,
  uses: ["game", "diagram", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "重力なしで直進する", on: "重力で放物線を描く" },
  values: ["v0 3.2 · 角度 50° · g 4.9", "飛行 約1.00s · 到達 約2.06", "頂点 約0.61", "x = vx·τ · y = vy·τ − ½·g·τ²"],
  related: ["gravity-drop", "explosion-debris", "collision-bounce-balls"]
};
export default meta;

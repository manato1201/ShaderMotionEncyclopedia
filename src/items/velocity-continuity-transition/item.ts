/* 速度ベクトルの連続性でつなぐ遷移 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "velocity-continuity-transition",
  cat: "reveal",
  kind: "shader",
  order: 2160,
  title: "速度ベクトルの連続性でつなぐ遷移",
  aka: ["Velocity Continuity Transition"],
  summary: "位置が合っていても速度が跳ぶと、観る人はそこで切れ目を感じる。向きと速さが続いていれば、背景が替わっても同じ運動として読める。デモでは同じ向きと速さで進み続ける要素と、速度が跳ぶ要素として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "速度が跳んで切れて見える動き", on: "途切れず続く動き" },
  values: ["loop 4s", "count 48 · freq 6", "cycles 4 / loop · amp 0.375", "#06d6a0 → #118ab2 → #073b4c"],
};
export default meta;

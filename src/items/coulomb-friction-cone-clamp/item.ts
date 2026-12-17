/* クーロン摩擦の円錐と上限 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "coulomb-friction-cone-clamp",
  cat: "physics",
  kind: "motion",
  order: 2200,
  title: "クーロン摩擦の円錐と上限",
  aka: ["Coulomb Friction Cone"],
  summary: "必要な摩擦が上限内なら固着し、超えれば上限の分だけ効いて滑り続ける。デモでは上限の円錐の中で摩擦の矢印が切り取られる様子として見せる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["dreamy", "soft"],
  compare: { off: "摩擦が無制限に効く", on: "上限で切り取られる" },
  values: ["loop 5s", "count 40 · freq 4", "cycles 2 / loop · amp 0.4", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;

/* SQUAD(回転キーを滑らかにつなぐ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quaternion-squad",
  cat: "interpolation",
  kind: "motion",
  order: 2170,
  title: "SQUAD(回転キーを滑らかにつなぐ)",
  aka: ["Quaternion Squad"],
  summary: "回転キーごとに補助制御点を作り、キー通過時の角速度の急変を和らげる。デモでは向きが折れずに巡る関節の列として見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "キーで角速度が折れる", on: "キーを滑らかに通過する" },
  values: ["loop 5s", "count 55 · freq 12", "cycles 1 / loop · amp 0.22", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;

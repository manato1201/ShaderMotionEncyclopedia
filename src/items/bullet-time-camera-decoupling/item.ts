/* バレットタイム(被写体とカメラの時間分離) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bullet-time-camera-decoupling",
  cat: "interpolation",
  kind: "motion",
  order: 2510,
  title: "バレットタイム(被写体とカメラの時間分離)",
  aka: ["Bullet Time"],
  summary: "被写体とカメラの時間倍率を分けることで、止まった瞬間の周囲を移動して観察できる。デモでは止まった並びの周りを視点が巡る要素として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "被写体とカメラが同じ時間", on: "被写体は止まり視点だけ巡る" },
  values: ["loop 5s", "count 17 · freq 14", "cycles 2 / loop · amp 0.47", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;

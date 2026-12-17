/* 多次元CFL条件(方向の和) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cfl-condition-limit",
  cat: "physics",
  kind: "motion",
  order: 2060,
  title: "多次元CFL条件(方向の和)",
  aka: ["Multidimensional CFL Condition"],
  summary: "斜めに進む波では方向ごとの比が合算されるため、一方向だけ見た場合より許せる刻みが小さくなる。デモでは境目を超えた途端に波形が荒れて崩れる様子として見せる。",
  loop: 4,
  uses: ["film", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "波がなめらかに進む", on: "境目を超えて波が崩れる" },
  values: ["loop 4s", "count 24 · freq 3", "cycles 1 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;

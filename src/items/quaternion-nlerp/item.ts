/* クォータニオンNLERP(正規化する近似) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quaternion-nlerp",
  cat: "interpolation",
  kind: "motion",
  order: 2160,
  title: "クォータニオンNLERP(正規化する近似)",
  aka: ["Quaternion Nlerp"],
  summary: "四元数を直線で混ぜて長さだけ戻す近似は軽いが、回転の速さが途中で偏る。デモでは中ほどで速く進み両端で詰まる向きの列として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "球面弧で等角速度", on: "直線混合で中ほどが速い" },
  values: ["loop 4s", "count 48 · freq 9", "cycles 4 / loop · amp 0.55", "#9b5de5 → #00f5d4 → #fee440"],
};
export default meta;

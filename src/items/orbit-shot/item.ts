/* 周回ショット(対象のまわりを回る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "orbit-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 200,
  title: "周回ショット(対象のまわりを回る)",
  aka: ["Orbit Shot", "360°ショット", "回り込み"],
  summary:
    "対象を画面の中心に保ったまま、カメラが一定の半径でそのまわりを1周する。背景の柱が手前と奥で入れ替わっていくので、対象の立体感と空間の広がりが伝わる。",
  loop: 6,
  uses: ["film", "game", "product"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "正面のまま", on: "対象のまわりを回る" },
  values: ["半径 6", "高さ 2.2", "1周 360° / 6s", "角速度 60°/s", "FOV 40°"],
  related: ["dolly-zoom"]
};
export default meta;

/* タイムラプス(1日を8秒に) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "timelapse-interval-compression",
  cat: "motion-special",
  kind: "motion",
  order: 250,
  title: "タイムラプス(1日を8秒に)",
  aka: ["Timelapse"],
  summary: "撮影間隔を再生間隔より長く取ると、目に見えない遅い変化が動きとして現れる。街の 1 日が 8 秒に圧縮され、太陽・雲・車の光が流れる様子と、実時間で変化が見えない場合を比べる。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "実時間では変化が見えない", on: "1 日が 8 秒に圧縮される" },
  values: ["loop 8s", "圧縮率 10800倍", "撮影間隔 30s", "時計塔の針が回る"],
};
export default meta;

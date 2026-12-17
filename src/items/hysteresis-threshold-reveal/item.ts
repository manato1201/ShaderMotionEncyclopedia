/* ヒステリシス閾値によるちらつき防止 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hysteresis-threshold-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2060,
  title: "ヒステリシス閾値によるちらつき防止",
  aka: ["Hysteresis Threshold Reveal"],
  summary: "値が閾値の近くで揺れると、表示と非表示が高速に切り替わってちらつく。現れる条件と消える条件に差を付けると、一度現れた状態が揺れに耐えて保たれる。デモでは閾値付近で揺れる値の軌跡と二つの閾値の帯として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "soft"],
  compare: { off: "境界で点滅する表示", on: "揺れに耐えて安定する表示" },
  values: ["loop 4s", "count 60 · freq 4", "cycles 2 / loop · amp 0.375", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;

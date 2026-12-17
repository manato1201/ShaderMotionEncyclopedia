/* 全反射と臨界角 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "total-internal-reflection",
  cat: "optics",
  kind: "shader",
  order: 2020,
  title: "全反射と臨界角",
  aka: ["Total Internal Reflection"],
  summary: "水中から水面を見上げると、臨界角の外では水面が鏡になり、内側だけに空が見える。デモでは球の表面で透過と鏡面が切り替わる様子として見せる。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "角度によらず透過する", on: "臨界角で鏡に切り替わる" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;

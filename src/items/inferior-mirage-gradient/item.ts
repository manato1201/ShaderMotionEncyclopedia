/* 下位蜃気楼と屈折率勾配 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "inferior-mirage-gradient",
  cat: "optics",
  kind: "shader",
  order: 2150,
  title: "下位蜃気楼と屈折率勾配",
  aka: ["Inferior Mirage"],
  summary: "熱せられた地表近くでは屈折率が連続的に変わり、空の光が曲がって地面に映るため水たまりに見える。デモでは板の下部に空色の反射帯が現れる様子として見せる。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "地面がそのまま見える", on: "空が映る水面状の帯" },
  values: ["loop 8s", "count 80 · freq 7", "cycles 2 / loop · amp 0.4", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;

/* 下位蜃気楼(路面の水たまり) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "inferior-mirage-gradient",
  cat: "shader-weather",
  kind: "shader",
  order: 160,
  title: "下位蜃気楼(路面の水たまり)",
  aka: ["Inferior Mirage"],
  summary: "熱せられた地表近くでは空気の屈折率が連続的に変わり、空の光が曲がって地面に映るため、乾いた道路の先に水たまりがあるように見える。夏の路面や砂漠の演出に使う。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["immersive", "soft"],
  compare: { off: "乾いた路面だけ", on: "路面の先に水たまりが見える" },
  values: ["loop 8s", "映り込み 約 14 m 先"],
};
export default meta;

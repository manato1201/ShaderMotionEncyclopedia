/* 導体の複素屈折率と着色反射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "conductor-complex-ior",
  cat: "lighting",
  kind: "shader",
  order: 2080,
  title: "導体の複素屈折率と着色反射",
  aka: ["Complex IOR of Conductors"],
  summary: "金属では光が表面近くで吸収され、波長ごとに反射率が違うため金や銅の色がつく。デモでは球の反射色が角度で微妙に変わる様子として見せる。",
  loop: 5,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "無色の金属反射", on: "吸収で着色した反射" },
  values: ["loop 5s", "count 20 · freq 9", "cycles 3 / loop · amp 0.15", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;

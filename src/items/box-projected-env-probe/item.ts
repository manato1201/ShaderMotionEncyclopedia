/* 室内に合う環境反射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "box-projected-env-probe",
  cat: "shader-light",
  kind: "shader",
  order: 110,
  title: "室内に合う環境反射",
  aka: ["Box-Projected Environment Probes"],
  summary: "環境反射は、映り込みの位置が実際の部屋と合ってこそ自然に見える。デモは金属球の位置でキューブカメラを撮り直して位置の合う反射を見せ、ボックス投影はそれを静的なプローブと部屋の箱への投影で近似する方法。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "無限遠とみなす反射で位置が合わない", on: "部屋の壁に合う反射" },
  values: ["loop 5s", "球 x ±1.35", "壁まで 3.15–5.85"],
};
export default meta;

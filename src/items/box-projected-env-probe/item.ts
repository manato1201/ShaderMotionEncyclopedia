/* ボックス投影環境プローブ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "box-projected-env-probe",
  cat: "lighting",
  kind: "shader",
  order: 2770,
  title: "ボックス投影環境プローブ",
  aka: ["Box-Projected Environment Probes"],
  summary: "環境マップは無限遠の仮定のため室内の反射がずれるが、箱へ投影すれば壁の位置に合った反射になる。デモでは反射像が壁の位置に張り付く様子として見せる。",
  loop: 5,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "無限遠とみなす反射", on: "部屋の壁に合う反射" },
  values: ["loop 5s", "count 71 · freq 12", "cycles 3 / loop · amp 0.24", "#ffb703 → #023047 → #8ecae6"],
};
export default meta;

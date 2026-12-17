/* 粘性の陰的拡散求解 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "implicit-viscosity-diffusion",
  cat: "flow",
  kind: "shader",
  order: 2200,
  title: "粘性の陰的拡散求解",
  aka: ["Implicit Viscosity Diffusion"],
  summary: "粘性項は速度のラプラシアンであり、陽的に解くと粘性が大きいほど時間刻みが制限されるため陰的求解が使われる。デモでは速い層が隣へ運動量を渡して均される様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "陽的計算で大きな粘性に耐えられない", on: "陰的求解で安定に均される" },
  values: ["loop 10s", "count 60 · freq 4", "cycles 4 / loop · amp 0.225", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;

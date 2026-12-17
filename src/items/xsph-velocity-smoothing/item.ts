/* XSPH速度平滑化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "xsph-velocity-smoothing",
  cat: "flow",
  kind: "shader",
  order: 2040,
  title: "XSPH速度平滑化",
  aka: ["XSPH Velocity Smoothing"],
  summary: "XSPHは粒子の速度そのものではなく位置更新に使う速度を近傍平均へ混ぜ、粒の交錯や散らばりを抑える。デモでは粒の列が整って流れる様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "粒が交錯し配置が荒れる", on: "粒がそろって滑らかに進む" },
  values: ["loop 8s", "count 37 · freq 12", "cycles 4 / loop · amp 0.315", "#14213d → #3a86ff → #caf0f8"],
};
export default meta;

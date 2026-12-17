/* MACスタッガード格子 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mac-staggered-grid-sampling",
  cat: "flow",
  kind: "shader",
  order: 2070,
  title: "MACスタッガード格子",
  aka: ["MAC Staggered Grid"],
  summary: "MAC格子は圧力をセル中心、速度の各成分をその方向のセル面に置くことで、チェッカーボード状の圧力振動を防ぐ。デモでは格子模様の板として、面と中心に置く配置の考え方を見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "同位置配置で圧力が市松に振動する", on: "ずらし配置で振動が出ない" },
  values: ["loop 5s", "count 58 · freq 7", "cycles 3 / loop · amp 0.45", "#3a0ca3 → #4361ee → #4cc9f0"],
};
export default meta;

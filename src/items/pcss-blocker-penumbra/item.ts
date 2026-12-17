/* PCSS(遮蔽物距離で半影幅を決める) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pcss-blocker-penumbra",
  cat: "lighting",
  kind: "shader",
  order: 2310,
  title: "PCSS(遮蔽物距離で半影幅を決める)",
  aka: ["Percentage-Closer Soft Shadows"],
  summary: "光源の大きさと、遮蔽物から受光面までの距離の比から半影幅を推定し、接地部は硬く離れるほど柔らかい影にする。デモでは影の縁のぼけ幅が場所ごとに変わる板として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "どこも同じぼけ幅", on: "接地は硬く離れると柔らかい" },
  values: ["loop 5s", "count 23 · freq 8", "cycles 2 / loop · amp 0.25", "#90caf9 → #1b263b → #f1fa8c"],
};
export default meta;

/* ACESフィルミック曲線 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aces-tonemapping",
  cat: "colorscience",
  kind: "shader",
  order: 2120,
  title: "ACESフィルミック曲線",
  aka: ["ACES Filmic Tone Mapping"],
  summary: "明部は白へ滑らかに抜け、鮮やかな色も白へ寄る。デモでは曲線に並ぶ粒として、輝度と色の写像をなぞらえる。",
  loop: 5,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "明部が硬く白飛びする", on: "肩で滑らかに白へ抜ける" },
  values: ["loop 5s", "count 89 · freq 8", "cycles 4 / loop · amp 0.27", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;

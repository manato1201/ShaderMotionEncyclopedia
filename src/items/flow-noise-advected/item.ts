/* フローノイズ(勾配を回す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flow-noise-advected",
  cat: "procedural",
  kind: "shader",
  order: 2230,
  title: "フローノイズ(勾配を回す)",
  aka: ["Flow Noise"],
  summary: "模様が全体として流れ、渦を巻くように変形し続ける。デモでは流れて変形するうねりとして見せ、静止したうねりとの対比で原理が読めるようにする。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "静止したうねり", on: "流れて変形するうねり" },
  values: ["loop 6s", "count 90 · freq 15", "cycles 3 / loop · amp 0.47", "#bc4749 → #6a994e → #f2e8cf"],
};
export default meta;

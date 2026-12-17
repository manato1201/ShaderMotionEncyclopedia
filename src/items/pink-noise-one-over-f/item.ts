/* ピンクノイズ(周波数に反比例する分布) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pink-noise-one-over-f",
  cat: "procedural",
  kind: "shader",
  order: 2090,
  title: "ピンクノイズ(周波数に反比例する分布)",
  aka: ["Pink Noise / 1/f Noise"],
  summary: "自然界の多くのゆらぎに近い、尺度を変えても似た質感が続く場になる。デモでは大きなうねりと細部の釣り合いとして見せ、平坦な分布のざらつきとの対比で原理が読めるようにする。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "平坦な分布のざらつき", on: "大きなうねりと細部の釣り合い" },
  values: ["loop 8s", "count 72 · freq 15", "cycles 1 / loop · amp 0.35", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;

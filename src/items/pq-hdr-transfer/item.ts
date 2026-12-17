/* PQ伝達関数(ST 2084) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pq-hdr-transfer",
  cat: "colorscience",
  kind: "shader",
  order: 2160,
  title: "PQ伝達関数(ST 2084)",
  aka: ["Perceptual Quantizer (PQ)"],
  summary: "暗部に多くの符号値を割くことで、広い輝度域でも段差が見えにくい。デモでは曲線に並ぶ粒として、輝度軸と符号値の配分をなぞらえる。",
  loop: 4,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "等間隔配分で暗部に段差が出る", on: "知覚に合わせて暗部へ厚く配分する" },
  values: ["loop 4s", "count 21 · freq 6", "cycles 4 / loop · amp 0.45", "#14213d → #fca311 → #e5e5e5"],
};
export default meta;

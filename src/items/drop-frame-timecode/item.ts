/* ドロップフレームタイムコード(番号の間引き) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "drop-frame-timecode",
  cat: "interpolation",
  kind: "motion",
  order: 2570,
  title: "ドロップフレームタイムコード(番号の間引き)",
  aka: ["Drop-Frame Timecode"],
  summary: "実際の間隔が整数でない素材では、番号を時々飛ばすことで表示時刻と実時間のずれを抑えられる。デモでは番号を時々飛ばす目盛りの考え方を、棒の列に置き換えて見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "番号がずれ続ける表示", on: "番号を飛ばしてずれを抑える" },
  values: ["loop 6s", "count 59 · freq 6", "cycles 4 / loop · amp 0.39", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;

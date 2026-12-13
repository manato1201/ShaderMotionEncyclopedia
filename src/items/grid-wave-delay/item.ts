/* 格子の波(列ごとに遅らせる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "grid-wave-delay",
  cat: "array",
  kind: "motion",
  order: 1000,
  title: "格子の波(列ごとに遅らせる)",
  aka: ["Grid Wave Delay", "列の時間差"],
  summary: "格子に並べた柱を、左の列から順に少しずつ遅らせて持ち上げる。全部が同じ山の形で上下するのに、遅れだけで横へ進む波の帯が見える。並びに方向を与える一番素直な時間差の付け方。",
  loop: 6,
  uses: ["ui", "film", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全部いっせいに上下する", on: "左の列から順に遅らせる" },
  values: ["9×7 = 63 本 · 間隔 0.42", "遅れ = 列 / 8 × 2.2s", "開始 0.4s · 山の幅 1.2s", "高さ 0.35 → 1.05"],
  related: ["diagonal-sweep-delay", "column-cascade", "pendulum-wave"],
};
export default meta;

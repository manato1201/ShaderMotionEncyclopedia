/* 縞模様(周期と境目の締め) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stripes-pattern",
  cat: "shader-procedural",
  kind: "shader",
  order: 600,
  title: "縞模様(周期と境目の締め)",
  aka: ["Stripes", "ストライプ"],
  summary: "座標の周期関数をしきい値で切ると縞になる。境目のぼかし幅を変えるだけで、硬い縞から柔らかいグラデーションまで作り分けられる。",
  loop: 8,
  uses: ["ui", "product", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "境目をぼかした縞", on: "境目を締めた縞" },
  values: ["周期 fract(x)", "境目ぼかし半幅 0.04", "縞の比 1:1", "scale 3.2"],
  related: ["checker-pattern", "radial-rings-pattern", "grid-lines-pattern"]
};
export default meta;

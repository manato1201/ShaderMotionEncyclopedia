/* 逆光の上昇(影が縮んでいく) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "backlight-rise",
  cat: "shader-light",
  kind: "shader",
  order: 60,
  title: "逆光の上昇(影が縮んでいく)",
  aka: ["Backlight Rise", "日の出の逆光"],
  summary: "被写体の後ろで光が低い位置から上がっていくと、正面は影のまま、足元から手前に伸びる長い影が少しずつ縮む。日の出の時刻の移り変わりを、影の長さだけで伝えることができる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["dreamy", "calm"],
  compare: { off: "中ほどの高さに固定", on: "低い所から上がる" },
  values: ["高さ 0.4 ↔ 2.6 · 往復 8s", "h = 0.4+2.2·tri(t/8)", "光源は後方 4.2", "影 2048px"],
  related: ["rim-light-orbit", "window-light-move", "sun-arc-shadow"]
};
export default meta;

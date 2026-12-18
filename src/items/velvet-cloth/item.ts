/* ベルベット — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "velvet-cloth",
  cat: "shader-surface",
  kind: "shader",
  order: 370,
  title: "ベルベット",
  aka: ["Velvet", "ビロード", "起毛布"],
  summary:
    "布の表面の細かい毛が、視線に対して斜めの場所で光を散らす。折り目の山と谷で明るさが逆転するような、縁だけ明るいシーン反射がベルベットらしさの芯になる。",
  loop: 6,
  uses: ["film", "product", "game"],
  impressions: ["soft", "calm"],
  compare: { off: "つや消しの布", on: "毛羽が光るベルベット" },
  values: [
    "loop 6s",
    "シーン指数 3.0",
    "折り目 7 山",
    "色 深紅 #7a1020",
    "毛羽ノイズ scale 90",
  ],
  related: ["anisotropic-cloth-warp-weft", "cloth-wave-sheet"]
};
export default meta;

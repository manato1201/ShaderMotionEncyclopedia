/* 燃える縁で消える — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "burn-edge",
  cat: "shader-vfx",
  kind: "shader",
  order: 40,
  title: "燃える縁で消える",
  aka: ["Burn Edge", "燃焼消去", "炭化"],
  summary: "ノイズのしきい値で画素を捨て、捨てる境目のすぐ外側だけを赤く光らせ、その内側を炭のように暗くする。光る縁と炭の帯が進むにつれて、物が燃えながら崩れていくように見える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "bold"],
  compare: { off: "一様に消える", on: "縁が赤く光り炭になる" },
  values: [
    "progress 0 → 1 → 0 / 6s",
    "燃える 2.2s · 戻る 1.8s",
    "edge 0.06 · char 0.16",
    "fBm 4 オクターブ · scale 2.2",
    "glow 6 · ゆらぎ sin",
  ],
  related: ["dissolve", "ink-spread"]
};
export default meta;

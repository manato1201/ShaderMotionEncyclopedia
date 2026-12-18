/* 溶け合うメタボール(滑らかな和 smin) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smooth-min-union",
  cat: "shader-procedural",
  kind: "shader",
  order: 530,
  title: "溶け合うメタボール(滑らかな和 smin)",
  aka: ["Smooth Minimum Union"],
  summary: "距離場の和を滑らかにすると、接続部に橋のような膨らみが現れて有機的に溶け合う。デモは液体金属の玉が触れる前から橋を架ける様子をレイマーチングで描く。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "触れた所に鋭い稜が残る", on: "橋が架かって溶け合う" },
  values: ["loop 6s", "smin の k 0.48", "レイマーチング 80 段"],
};
export default meta;

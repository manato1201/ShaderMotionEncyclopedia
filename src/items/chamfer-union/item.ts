/* 面取りの和集合 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "chamfer-union",
  cat: "sdf",
  kind: "shader",
  order: 2090,
  title: "面取りの和集合",
  aka: ["Chamfer Union"],
  summary: "稜の代わりに一定幅の斜面が入り、光の反射が帯状に現れる。デモでは箱の部品が組み上がる様子として、接続部に面取りが入る考え方をなぞらえる。",
  loop: 8,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "鋭い稜か丸みしか選べない", on: "斜面の帯が接続部に入る" },
  values: ["loop 8s", "count 68 · freq 13", "cycles 1 / loop · amp 0.54", "#e4572e → #f2a541 → #2e86ab"],
};
export default meta;

/* プログレッシブ蓄積 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "progressive-accumulation",
  cat: "sampling",
  kind: "shader",
  order: 2100,
  title: "プログレッシブ蓄積",
  aka: ["Progressive Accumulation"],
  summary: "一枚では粗い標本の集まりでも、平均を重ねるほど真の値へ近づいて滑らかになる。デモでは点群の散らばりとして、平均でむらが減る考え方をなぞらえる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "一枚だけではノイズだらけ", on: "平均で滑らかに収束する" },
  values: ["loop 10s", "count 53 · freq 9", "cycles 2 / loop · amp 0.41", "#264653 → #e76f51 → #f4a261"],
};
export default meta;

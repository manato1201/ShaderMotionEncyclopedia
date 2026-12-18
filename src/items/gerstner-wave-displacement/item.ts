/* ゲルストナー波の海面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gerstner-wave-displacement",
  cat: "shader-weather",
  kind: "shader",
  order: 120,
  title: "ゲルストナー波の海面",
  aka: ["Summed Gerstner Waves"],
  summary: "頂点を波の進行方向へも寄せるゲルストナー波を重ねると、波頭が尖り谷が丸い海らしい形になる。急峻さの合計が1を超えると自己交差するので配分が要る。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "丸いサイン波のうねり", on: "波頭が尖るゲルストナー波" },
  values: ["loop 5s", "波 3 本", "波長 4.6 / 2.5 / 1.45 m"],
};
export default meta;

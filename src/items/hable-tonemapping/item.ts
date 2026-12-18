/* フィルム調トーンマッピング（Hable） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hable-tonemapping",
  cat: "shader-post",
  kind: "shader",
  order: 210,
  title: "フィルム調トーンマッピング（Hable）",
  aka: ["Hable / Uncharted 2 Tone Mapping"],
  summary: "夕日のような明暗差の大きい景色を画面に収めるとき、単純に切り取ると太陽は白く潰れ影は黒く潰れる。デモは同じ夕景をモニタの左半分(切り取り)と右半分(Hable の曲線)で並べ、明部を粘らせ暗部を締めて両方の階調を残す様子を比べる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "明部が白く潰れ暗部が黒く潰れる", on: "左の白飛びと右のフィルム調を1画面で比べる" },
  values: ["loop 6s", "露出は 0.7-1.6 倍で往復", "曲線 A=0.15 B=0.50 C=0.10", "画面 4.6×2.6m"],
};
export default meta;

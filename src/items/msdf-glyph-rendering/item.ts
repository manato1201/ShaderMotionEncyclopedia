/* MSDF文字(拡大しても角が鋭い) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "msdf-glyph-rendering",
  cat: "shader-procedural",
  kind: "shader",
  order: 310,
  title: "MSDF文字(拡大しても角が鋭い)",
  aka: ["MSDF", "距離場フォント"],
  summary: "文字の輪郭までの距離を色チャンネルに分けて持つと、拡大しても角の鋭さが残る。大きな「永」の字へ寄っていくと、onでは角と払いが鋭いまま大きくなり、offの通常の距離場では角が丸まり輪郭がぼける。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "拡大で角が丸まりぼける", on: "拡大しても角が鋭い" },
  values: ["loop 4s", "拡大 1.0→1.95倍", "3群の距離場"],
};
export default meta;

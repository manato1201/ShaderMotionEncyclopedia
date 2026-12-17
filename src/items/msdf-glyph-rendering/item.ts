/* MSDF文字描画 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "msdf-glyph-rendering",
  cat: "sdf",
  kind: "shader",
  order: 2250,
  title: "MSDF文字描画",
  aka: ["Multi-channel Signed Distance Field Text"],
  summary: "通常の距離場では角が丸まるが、チャンネル分割で稜の情報が残る。デモでは格子模様の板として、拡大しても角の鋭さが残る考え方をなぞらえる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "拡大で文字がぼけるか角が丸まる", on: "拡大しても角が鋭い" },
  values: ["loop 4s", "count 91 · freq 8", "cycles 2 / loop · amp 0.495", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;

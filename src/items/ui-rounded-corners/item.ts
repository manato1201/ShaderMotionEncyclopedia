/* 角丸UI(SDF) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ui-rounded-corners",
  cat: "shader-post",
  kind: "shader",
  order: 1300,
  title: "角丸UI(SDF)",
  aka: ["Rounded Corners", "角丸", "SDFマスク"],
  summary: "角丸長方形の符号付き距離(SDF)でUIパネルの形を切り取り、境目をなめらかにぼかして縁の線と影を付ける。半径を変えるだけで、直角から丸みのあるカードまで同じ式で作れる。",
  loop: 8,
  uses: ["ui", "game", "product"],
  impressions: ["soft", "explanatory", "calm"],
  compare: { off: "直角のパネル", on: "角丸と縁・影のあるパネル" },
  values: ["半径 0.09(短辺比)", "縁の線 2 画素相当", "影は SDF のぼかし", "amount 1.0"],
  related: ["sdf-mask-signed-distance", "msdf-glyph-rendering", "edge-outline"],
};
export default meta;

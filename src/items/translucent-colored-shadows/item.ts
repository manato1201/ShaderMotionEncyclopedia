/* 色付き透過影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "translucent-colored-shadows",
  cat: "lighting",
  kind: "shader",
  order: 2470,
  title: "色付き透過影",
  aka: ["Translucent Colored Shadows"],
  summary: "色ガラスのような素材では影が黒くならず透過色に染まるため、深度と一緒に透過色を保存する。デモでは色のついた影が板に落ちる様子として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "黒い影だけ", on: "透過色に染まる影" },
  values: ["loop 6s", "count 55 · freq 4", "cycles 2 / loop · amp 0.57", "#90caf9 → #1b263b → #f1fa8c"],
};
export default meta;

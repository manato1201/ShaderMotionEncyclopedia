/* フォトクロミズム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "photochromism-uv",
  cat: "optics",
  kind: "shader",
  order: 2220,
  title: "フォトクロミズム",
  aka: ["Photochromism"],
  summary: "調光レンズは紫外線を受けると分子が変化して暗くなり、室内では徐々に透明に戻る。デモでは板が光の強さで暗くなる様子として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "光によらず透明", on: "紫外線で暗くなる" },
  values: ["loop 6s", "count 32 · freq 12", "cycles 1 / loop · amp 0.3", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;

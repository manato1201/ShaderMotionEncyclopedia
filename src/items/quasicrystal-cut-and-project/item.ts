/* 準結晶タイル(10回対称の模様) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quasicrystal-cut-and-project",
  cat: "shader-procedural",
  kind: "shader",
  order: 390,
  title: "準結晶タイル(10回対称の模様)",
  aka: ["Quasicrystal / Cut-and-Project"],
  summary: "5方向の余弦波を重ねると10回対称で、繰り返しの周期がないのに秩序のある準結晶らしい模様になる。タイルや装飾の質感に使える。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "普通の格子タイルの繰り返し", on: "周期のない10回対称の模様" },
  values: ["loop 10s", "5方向の波", "周期なし"],
};
export default meta;

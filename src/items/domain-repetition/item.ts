/* 立体のドメイン繰り返し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "domain-repetition",
  cat: "sdf",
  kind: "shader",
  order: 2100,
  title: "立体のドメイン繰り返し",
  aka: ["Domain Repetition"],
  summary: "形の定義は一つのまま、評価する座標だけが周期で巻き戻る。デモでは群れの要素の並びとして、一つの形が格子へ複製される考え方をなぞらえる。",
  loop: 10,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "形を大量に配置する", on: "座標を巻き戻して複製する" },
  values: ["loop 10s", "count 75 · freq 16", "cycles 2 / loop · amp 0.18", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;

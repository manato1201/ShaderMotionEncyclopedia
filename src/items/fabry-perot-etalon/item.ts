/* ファブリ・ペロー干渉計 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fabry-perot-etalon",
  cat: "optics",
  kind: "shader",
  order: 2070,
  title: "ファブリ・ペロー干渉計",
  aka: ["Fabry-Perot Etalon"],
  summary: "向かい合う半透明面の間で何度も反射した光が干渉し、特定の波長だけが鋭く透過する。デモでは板に細い同心円の縞が現れる様子として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "幅の広い透過", on: "鋭いピークの透過縞" },
  values: ["loop 8s", "count 80 · freq 7", "cycles 2 / loop · amp 0.4", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;

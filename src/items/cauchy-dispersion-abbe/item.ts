/* コーシーの分散式とアッベ数 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cauchy-dispersion-abbe",
  cat: "optics",
  kind: "shader",
  order: 2010,
  title: "コーシーの分散式とアッベ数",
  aka: ["Cauchy Dispersion / Abbe Number"],
  summary: "ガラスは短波長ほど強く屈折するため、白い光が色に分かれる。その強さはアッベ数で材質ごとに決まる。デモでは板の縁に色の帯が広がる様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "色の分かれない屈折", on: "波長で分かれる色の帯" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;

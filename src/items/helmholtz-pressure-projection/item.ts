/* ヘルムホルツ圧力射影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "helmholtz-pressure-projection",
  cat: "flow",
  kind: "shader",
  order: 2110,
  title: "ヘルムホルツ圧力射影",
  aka: ["Pressure Projection"],
  summary: "圧力射影は任意の速度場を発散なし成分と勾配成分に分け、勾配成分を圧力として差し引くことで体積保存を課す。デモでは湧き出しのある場が回り込む場へ直る様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "湧き出しと吸い込みが残る", on: "発散が消え流れが回り込む" },
  values: ["loop 4s", "count 86 · freq 5", "cycles 3 / loop · amp 0.225", "#123a5c → #2e86ab → #a8dadc"],
};
export default meta;

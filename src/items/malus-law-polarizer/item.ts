/* マリュースの法則 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "malus-law-polarizer",
  cat: "optics",
  kind: "shader",
  order: 2040,
  title: "マリュースの法則",
  aka: ["Malus Law"],
  summary: "偏光した光を第二の偏光板に通すと、軸の角度差に応じて明るさが余弦の二乗で変わる。デモでは板の明るさが回転で消える様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "回しても変わらない明るさ", on: "直交で消える明るさ" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;

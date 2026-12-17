/* 格子流体の射影法 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "eulerian-projection-fluid",
  cat: "physics",
  kind: "motion",
  order: 2240,
  title: "格子流体の射影法",
  aka: ["Eulerian Projection Method"],
  summary: "射影の段階で速度場の湧き出しと吸い込みが消え、非圧縮の条件を満たす渦の流れが残る。デモでは流れが渦を巻きながらも発散が抑えられる様子として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "発散が残る", on: "射影で発散が消える" },
  values: ["loop 6s", "count 48 · freq 6", "cycles 2 / loop · amp 0.35", "#7209b7 → #4cc9f0 → #f7f7f7"],
};
export default meta;

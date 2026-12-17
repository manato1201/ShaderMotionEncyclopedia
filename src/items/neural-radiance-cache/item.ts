/* ニューラル放射キャッシュ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "neural-radiance-cache",
  cat: "lighting",
  kind: "shader",
  order: 2800,
  title: "ニューラル放射キャッシュ",
  aka: ["Neural Radiance Cache"],
  summary: "経路追跡の跳ね返り後半を学習済み推定で置き換えると、少ないレイで多重反射の明るさを得られる。デモでは粒立ちが学習の進行で均されていく様子として見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "全経路を追跡", on: "学習した推定で置き換え" },
  values: ["loop 10s", "count 92 · freq 13", "cycles 2 / loop · amp 0.45", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;

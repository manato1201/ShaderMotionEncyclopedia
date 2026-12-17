/* ディープシャドウマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "deep-shadow-maps",
  cat: "lighting",
  kind: "shader",
  order: 2460,
  title: "ディープシャドウマップ",
  aka: ["Deep Shadow Maps"],
  summary: "髪や煙のような半透明の集まりは、深度ごとの透過率を保存すれば重なり具合に応じた影になる。デモでは深度の段ごとに濃さが増す棒として見せる。",
  loop: 5,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "不透明か透明かの影", on: "深度で濃くなる影" },
  values: ["loop 5s", "count 48 · freq 13", "cycles 1 / loop · amp 0.5", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;

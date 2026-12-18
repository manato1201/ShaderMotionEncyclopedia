/* 差集合で彫り込む(CSG) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "csg-subtraction",
  cat: "shader-procedural",
  kind: "shader",
  order: 80,
  title: "差集合で彫り込む(CSG)",
  aka: ["CSG Subtraction"],
  summary: "石の塊から円筒と球の道具で形を引くと、横穴の貫通と窪みが彫り込まれる。デモは塊を 11³ のボクセルで表し、道具に入ったボクセルを消す近似で、内壁の段差まで見える。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "道具が通り過ぎるだけ", on: "横穴と窪みが彫り込まれる" },
  values: ["loop 5s", "grid 11^3", "tools cylinder + sphere"],
};
export default meta;

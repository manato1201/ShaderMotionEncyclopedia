/* ゴボの模様光(型板の影を回す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gobo-pattern-light",
  cat: "shader-light",
  kind: "shader",
  order: 280,
  title: "ゴボの模様光(型板の影を回す)",
  aka: ["Gobo Light", "型板照明"],
  summary: "スポットライトの前に隙間のある型板（輪・中心円盤・6 本のスポーク）を置くと、床に模様の光が落ちる。型板を回すと模様が回転し、舞台の背景や床に動きが生まれる。模様の形は型板の隙間の並びで決まる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "型板なしの素の光", on: "模様が回る" },
  values: ["型板 180° / 8s", "スポーク 6 本 · 隙間 6 区画", "スポット半角 26°", "型板の高さ 3.4"],
  related: ["window-light-move", "moving-spotlight", "volumetric-light-shaft"]
};
export default meta;

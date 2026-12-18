/* すりガラスのぼけた透過 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "walter-rough-btdf",
  cat: "shader-surface",
  kind: "shader",
  order: 380,
  title: "すりガラスのぼけた透過",
  aka: ["Walter Rough BTDF"],
  summary: "すりガラスでは微小面ごとに屈折方向がばらつくため、向こう側の像が粗さに応じてぼける。明るさと色は残り、形だけが溶ける。デモは Walter の BTDF を評価せず、粗さに応じた円盤状のぼかしで近似する。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "透明で向こうがはっきり見える", on: "粗さで像が溶ける" },
  values: ["loop 5s", "粗さ0.45〜0.85", "窓の向こうの景色"],
};
export default meta;

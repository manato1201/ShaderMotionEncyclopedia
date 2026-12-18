/* 拍動する膨らみ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "inflate-pulse",
  cat: "shader-procedural",
  kind: "shader",
  order: 230,
  title: "拍動する膨らみ",
  aka: ["Inflate Pulse", "脈打つ", "呼吸する膨らみ"],
  summary: "頂点を法線の向きへ押し出す量を、時間の sin で周期的に増減させる。形そのものは作り替えず、押し出し量だけを揺らすので、心臓や呼吸のように一定のリズムで膨らんで戻る動きになる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "静止したまま", on: "時間で膨らみが脈打つ" },
  values: ["amp 0.09", "周期 2.0s · 6s で 3 回", "押し出し = amp × (0.5 + 0.5 sin)", "球 r 0.55"],
  related: ["squash-stretch", "face-explode", "shape-morph"]
};
export default meta;

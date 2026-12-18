/* 髪の二重ハイライト(マルシュナー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "marschner-hair-lobes",
  cat: "shader-surface",
  kind: "shader",
  order: 190,
  title: "髪の二重ハイライト(マルシュナー)",
  aka: ["Marschner Hair Model"],
  summary: "髪では表面反射の白い帯と、毛の内部を通って出る色の付いた帯がずれて 2 本現れる。逆光では透過の帯が強まる。デモは暗い背中の長い髪に寄り、細い白い帯と下にずれた橙色の帯を分けて見せる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "帯が 1 本だけの艶", on: "白い帯と色の帯がずれて 2 本" },
  values: ["loop 6s", "R + TRT + TT", "帯の間隔 約0.42"],
};
export default meta;

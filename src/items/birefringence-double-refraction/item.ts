/* 方解石の複屈折（二重に見える文字） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "birefringence-double-refraction",
  cat: "shader-surface",
  kind: "shader",
  order: 40,
  title: "方解石の複屈折（二重に見える文字）",
  aka: ["Birefringence"],
  summary: "方解石の結晶を文字の上に置くと、光が常光と異常光に分かれて文字が二重に見える。結晶を回すと片方の像だけが回ってずれる。",
  loop: 4,
  uses: ["film", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "ただの透明な板で像は一つ", on: "文字が二重に分かれて見える" },
  values: ["結晶 1.9×0.55×1.3m", "像のずれ 最大 0.34m", "回転 ±28°"],
};
export default meta;

/* 絵画調フィルタ(桑原) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kuwahara-painterly-filter",
  cat: "shader-post",
  kind: "shader",
  order: 270,
  title: "絵画調フィルタ(桑原)",
  aka: ["Kuwahara Filter"],
  summary: "輪郭を跨ぎにくい象限の平均を選ぶと、面の内側が平らになりながら境目が残って絵画のようになる。風景の実景が平らな色面に分かれる様子と、細部まで写実的な状態を比べる。デモは象限の平均を計算せず、素材の差し替えと細部の非表示で近似する。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "細部まで写実的な風景", on: "平らな色面と残る輪郭(油絵調)" },
  values: ["loop 4s", "色面 22（素材差し替えで近似）", "細部は除去"],
};
export default meta;

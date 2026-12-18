/* ベイリンググレア(白っぽい霞) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "veiling-glare-psf",
  cat: "shader-light",
  kind: "shader",
  order: 680,
  title: "ベイリンググレア(白っぽい霞)",
  aka: ["Veiling Glare"],
  summary: "強い光の一部がレンズ内で画面全体へ薄く散ると、暗部が持ち上がって全体が白っぽくなる。逆光や古いレンズの空気感を出す一方、コントラストは失われる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "澄んだコントラスト", on: "画面全体が白っぽく霞む" },
  values: ["loop 5s", "暗部の持ち上がり 約 34%"],
};
export default meta;

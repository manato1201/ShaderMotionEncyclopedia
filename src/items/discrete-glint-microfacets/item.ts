/* 雪面・メタリック塗装の瞬き(微小面の閃き) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "discrete-glint-microfacets",
  cat: "shader-surface",
  kind: "shader",
  order: 100,
  title: "雪面・メタリック塗装の瞬き(微小面の閃き)",
  aka: ["Glints", "グリント"],
  summary: "雪やメタリック塗装では、無数の小さな面のうち光の向きに偶然そろったものだけが鋭く光り、点状の瞬きとして見える。雪面に寄った構図でonでは小さく鋭い星型の閃光が多数散り、視点の揺れで別の点が光る。offの滑らかな艶では面全体が均一に光るだけになる。",
  loop: 4,
  uses: ["product", "game"],
  impressions: ["immersive", "soft"],
  compare: { off: "滑らかに広がる艶だけ", on: "点状に瞬く閃きが散る" },
  values: ["loop 4s", "閃き 1400点(星型)", "松 7本 · 雪だるま"],
};
export default meta;

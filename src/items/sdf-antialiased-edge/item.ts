/* 距離による縁のアンチエイリアス — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-antialiased-edge",
  cat: "sdf",
  kind: "shader",
  order: 2280,
  title: "距離による縁のアンチエイリアス",
  aka: ["SDF Antialiased Edge"],
  summary: "拡大縮小しても縁のぼけ幅が画素単位で保たれ、輪郭が滑らかに見える。デモでは縞模様の板として、縁の階調帯の考え方をなぞらえる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "縁が階段状にギザつく", on: "距離で被覆率を求めて滑らかにする" },
  values: ["loop 8s", "count 16 · freq 3", "cycles 1 / loop · amp 0.225", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;

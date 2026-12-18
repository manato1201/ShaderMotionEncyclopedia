/* 水彩画風 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "watercolor-style",
  cat: "shader-post",
  kind: "shader",
  order: 490,
  title: "水彩画風",
  aka: ["Watercolor", "水彩", "にじみ"],
  summary:
    "絵の輪郭をノイズでにじませ、縁に顔料が溜まる濃い輪郭、濃さのむら、紙の目に沈む粒、塗り残した余白を重ねる。くっきりした絵が、水を含んだ紙に描いた水彩画の質感に変わる。",
  loop: 8,
  uses: ["film", "ui", "product"],
  impressions: ["soft", "calm", "dreamy"],
  compare: { off: "元の絵", on: "にじみと顔料の溜まりのある水彩" },
  values: [
    "loop 8s",
    "にじみ幅 noise 0.022",
    "顔料の溜まり 縁で濃くなる",
    "紙の目 260",
    "色の段階 6",
  ],
};
export default meta;

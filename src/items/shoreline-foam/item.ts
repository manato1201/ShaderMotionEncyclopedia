/* 汀の泡(波打ち際) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shoreline-foam",
  cat: "shader-weather",
  kind: "shader",
  order: 1170,
  title: "汀の泡(波打ち際)",
  aka: ["Shoreline Foam", "波打ち際", "Surf Foam"],
  summary:
    "波が砂浜に寄せては返す汀の泡。汀からの距離が小さい所に泡の帯を作り、波の周期で帯を前後させ、濡れた砂を暗くする。海辺の景色の要。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "水と砂の硬い境目", on: "泡の帯が寄せては返す" },
  values: [
    "loop 6s",
    "泡 foam 1.0",
    "波の振幅 0.35m",
    "波 2 回/loop",
  ],
  related: ["gerstner-wave-displacement", "whitewater-potential-foam-generation", "water-ripple-rings", "terrain-altitude-blend"],
};
export default meta;

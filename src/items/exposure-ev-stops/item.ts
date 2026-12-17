/* 露出と段(EV) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "exposure-ev-stops",
  cat: "colorscience",
  kind: "shader",
  order: 2150,
  title: "露出と段(EV)",
  aka: ["Exposure Value / Stops"],
  summary: "段の等間隔は倍率の等比数列であり、明部の潰れと暗部の浮きが同時に動く。デモでは棒の列の高さの移りとして、段ごとの倍率の変化をなぞらえる。",
  loop: 10,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "露出固定で明暗どちらかが潰れる", on: "段をずらして守る側を選ぶ" },
  values: ["loop 10s", "count 14 · freq 3", "cycles 3 / loop · amp 0.405", "#6d597a → #b56576 → #eaac8b"],
};
export default meta;

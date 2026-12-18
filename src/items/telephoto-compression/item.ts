/* 望遠の圧縮(奥行きが詰まる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "telephoto-compression",
  cat: "motion-camera",
  kind: "motion",
  order: 350,
  title: "望遠の圧縮(奥行きが詰まる)",
  aka: ["Telephoto Compression", "圧縮効果"],
  summary: "遠くから望遠で撮ると、手前と奥の物の大きさの差が小さくなり、柱の列が重なって詰まって見える。距離の比が小さいことが原因で、レンズ自体が奥行きを潰すわけではない。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["tense", "calm"],
  compare: { off: "広角で近くから", on: "望遠で遠くから(FOV 14°)" },
  values: ["FOV 14° · z 16.0 → 13.5", "off FOV 46° · z 4.6 → 3.9", "柱の間隔 2.0 が詰まって見える", "被写体の大きさはほぼ同じ"],
  related: ["wide-angle-distortion", "fisheye-lens", "push-in-slow", "dolly-zoom"]
};
export default meta;

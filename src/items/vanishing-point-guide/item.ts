/* 消失点へ集まる線で奥行きを引く — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vanishing-point-guide",
  cat: "depth",
  kind: "motion",
  order: 1020,
  title: "消失点へ集まる線で奥行きを引く",
  aka: ["Vanishing Point", "一点透視のガイド"],
  summary: "平行な線は画面の中で一点(消失点)へ集まって見える。床や天井の縁に沿ってガイド線を引くと、奥行きの向きと深さが一本の収束として読める。",
  loop: 8,
  uses: ["diagram", "film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "ガイド線なし", on: "消失点へ線を引く" },
  values: ["消失点 (0, 1.3, −14)", "ガイド 4 本", "柱 6 対 · 間隔 2.2", "カメラ横揺れ ±0.35"],
  related: ["horizon-line-placement", "ground-plane-grid", "parallax-layers"],
};
export default meta;

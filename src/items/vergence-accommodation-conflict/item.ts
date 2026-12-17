/* 輻輳と調節の不一致 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vergence-accommodation-conflict",
  cat: "depth",
  kind: "motion",
  order: 2040,
  title: "輻輳と調節の不一致",
  aka: ["Vergence-Accommodation Conflict"],
  summary: "立体表示では両眼の向きは仮想の距離を向きながら、焦点は画面面に合ったままになる。この不一致が大きいほど疲れやすく、奥行きの知覚も圧縮されやすい。デモでは両眼の向きと焦点面がずれた状態の図解として見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["soft", "calm"],
  compare: { off: "二つの信号が一致する状態", on: "信号が食い違う状態" },
  values: ["loop 8s", "count 30 · freq 12", "cycles 4 / loop · amp 0.285", "#7209b7 → #4cc9f0 → #f72585"],
};
export default meta;

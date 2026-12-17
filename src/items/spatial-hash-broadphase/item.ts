/* 空間ハッシュの広域判定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spatial-hash-broadphase",
  cat: "physics",
  kind: "motion",
  order: 2080,
  title: "空間ハッシュの広域判定",
  aka: ["Spatial Hash Broadphase"],
  summary: "全ての組み合わせを調べる代わりに近くの相手だけを調べるため、物体数が増えても計算が破綻しにくい。デモではマスごとに候補の組が色分けされて示される様子として見せる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "全組み合わせを調べる", on: "近傍の組だけ調べる" },
  values: ["loop 6s", "count 48 · freq 6", "cycles 2 / loop · amp 0.35", "#7209b7 → #4cc9f0 → #f7f7f7"],
};
export default meta;

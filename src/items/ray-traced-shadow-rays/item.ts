/* 影レイによる可視判定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ray-traced-shadow-rays",
  cat: "lighting",
  kind: "shader",
  order: 2370,
  title: "影レイによる可視判定",
  aka: ["Ray-Traced Shadow Rays"],
  summary: "光源への直線が遮蔽物に当たるかどうかを直接調べるため、細い物や遠くの物でも影が崩れにくい。デモでは点から光源へ伸びる線が遮られると暗くなる様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "遮蔽を調べない光", on: "レイが遮られたら影" },
  values: ["loop 6s", "count 65 · freq 10", "cycles 4 / loop · amp 0.27", "#f72585 → #4361ee → #4cc9f0"],
};
export default meta;

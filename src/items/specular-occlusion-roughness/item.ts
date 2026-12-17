/* 粗さ依存の鏡面遮蔽 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "specular-occlusion-roughness",
  cat: "lighting",
  kind: "shader",
  order: 2550,
  title: "粗さ依存の鏡面遮蔽",
  aka: ["Specular Occlusion"],
  summary: "粗い面は広い範囲から反射を受けるため遮蔽の影響が大きく、滑らかな面は反射方向次第になる。デモでは粗さの段ごとに反射の暗さが変わる球として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "反射は遮蔽されない", on: "粗さで変わる反射の暗さ" },
  values: ["loop 4s", "count 31 · freq 16", "cycles 2 / loop · amp 0.33", "#90caf9 → #1b263b → #f1fa8c"],
};
export default meta;

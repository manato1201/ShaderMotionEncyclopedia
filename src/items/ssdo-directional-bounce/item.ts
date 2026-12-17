/* SSDO(方向性遮蔽と跳ね返り) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ssdo-directional-bounce",
  cat: "lighting",
  kind: "shader",
  order: 2830,
  title: "SSDO(方向性遮蔽と跳ね返り)",
  aka: ["Screen Space Directional Occlusion"],
  summary: "遮蔽は光を遮るだけでなく自身の色を跳ね返すため、遮蔽物の色を使うと隅に色移りが生まれる。デモでは隅が遮蔽物の色に染まる様子として見せる。",
  loop: 6,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "遮蔽は暗くなるだけ", on: "遮蔽物の色が戻る隅" },
  values: ["loop 6s", "count 33 · freq 14", "cycles 1 / loop · amp 0.26", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;

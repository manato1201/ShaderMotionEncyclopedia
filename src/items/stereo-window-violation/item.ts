/* ステレオウィンドウ違反(枠で切れる手前物) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stereo-window-violation",
  cat: "depth",
  kind: "motion",
  order: 2050,
  title: "ステレオウィンドウ違反(枠で切れる手前物)",
  aka: ["Stereo Window Violation"],
  summary: "手前に出た物は枠より前にあるはずなのに、枠の位置で切れてしまうと前後関係が矛盾して見える。枠自体を手前に寄せるなどの回避策がある。デモでは手前に出た要素が枠で切れる配置と、枠を寄せて回避した配置として見せる。",
  loop: 10,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "枠で切れて矛盾する手前物", on: "矛盾なく収まる手前物" },
  values: ["loop 10s", "count 18 · freq 15", "cycles 1 / loop · amp 0.33", "#606c38 → #dda15e → #283618"],
};
export default meta;

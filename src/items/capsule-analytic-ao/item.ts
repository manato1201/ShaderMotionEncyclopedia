/* カプセル解析AO — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "capsule-analytic-ao",
  cat: "lighting",
  kind: "shader",
  order: 2580,
  title: "カプセル解析AO",
  aka: ["Capsule Analytic Ambient Occlusion"],
  summary: "キャラクターの部位をカプセルで表すと、脇や股の暗さをレイなしで安定して付けられる。デモでは棒状の形に近づくほど暗くなる面として見せる。",
  loop: 8,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "部位同士の遮蔽なし", on: "カプセルの近さで暗くなる" },
  values: ["loop 8s", "count 52 · freq 3", "cycles 1 / loop · amp 0.54", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;

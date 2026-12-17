/* ステンシル影ボリューム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stencil-shadow-volumes",
  cat: "lighting",
  kind: "shader",
  order: 2350,
  title: "ステンシル影ボリューム",
  aka: ["Stencil Shadow Volumes"],
  summary: "遮蔽物のシルエット辺を押し出して影の立体を作り、前面と背面の通過回数の差で内側を判定する。デモでは押し出された帯の内側だけが暗くなる形として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "影の立体がない", on: "立体の内側が影になる" },
  values: ["loop 4s", "count 51 · freq 14", "cycles 2 / loop · amp 0.53", "#ffb703 → #023047 → #8ecae6"],
};
export default meta;

/* サーチライトの首振り(光の柱が空を掃く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sweeping-searchlight",
  cat: "shader-light",
  kind: "shader",
  order: 630,
  title: "サーチライトの首振り(光の柱が空を掃く)",
  aka: ["Searchlight Sweep", "探照灯"],
  summary: "塔の上の探照灯が首を左右に振り、細い光の柱が地面と空を大きく掃く。光源は動かず向きだけが変わるので、照らす場所は遠くほど速く動き、柱そのものが見えるのが主役になる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "正面に固定", on: "左右へ首を振る" },
  values: ["首振り ±50° · 往復 10s", "az = 50°·cos(2πt/10)", "スポット半角 7°", "光源の高さ 3.15（デモ）"],
  related: ["moving-spotlight", "laser-beam-sweep", "volumetric-light-shaft"]
};
export default meta;

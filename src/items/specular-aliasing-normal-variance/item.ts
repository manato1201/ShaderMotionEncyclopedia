/* 鏡面エイリアシングと法線分散 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "specular-aliasing-normal-variance",
  cat: "sampling",
  kind: "shader",
  order: 2260,
  title: "鏡面エイリアシングと法線分散",
  aka: ["Specular Aliasing"],
  summary: "細かい法線の変化をそのまま拾うとハイライトが点滅するので、ばらつきの分だけ面を粗く扱う。デモでは球の表面の模様として、光の粒が均された艶に変わる考え方をなぞらえる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "ハイライトが点滅して荒れる", on: "粗さに変換され安定した艶になる" },
  values: ["loop 4s", "count 21 · freq 11", "cycles 2 / loop · amp 0.33", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;

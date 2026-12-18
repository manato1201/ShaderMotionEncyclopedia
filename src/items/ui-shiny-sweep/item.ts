/* UIキラッと光る(シャインスイープ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ui-shiny-sweep",
  cat: "shader-post",
  kind: "shader",
  order: 1310,
  title: "UIキラッと光る(シャインスイープ)",
  aka: ["Shine Sweep", "光の帯", "ボタンのきらめき"],
  summary: "斜めの光の帯がUIの上を周期的に横切り、帯の中だけ明るく光って星の粒が瞬く。押せる物や報酬の受け取りなど、注目してほしいUIに付ける定番の演出。",
  loop: 6,
  uses: ["ui", "game"],
  impressions: ["brisk", "bold", "soft"],
  compare: { off: "つや消しのバナー", on: "光の帯が横切る" },
  values: ["帯の周期 6s", "帯の傾き 斜め 0.35", "星の粒 90 × 60 セル", "amount 1.0"],
  related: ["discrete-glint-microfacets", "iridescent-film", "fresnel-rim"],
};
export default meta;

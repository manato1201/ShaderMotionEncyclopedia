/* 慣性スクロールとスナップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "momentum-snap-settling",
  cat: "motion-ui",
  kind: "motion",
  order: 250,
  title: "慣性スクロールとスナップ",
  aka: ["Momentum and Snap"],
  summary: "写真カードのカルーセルを弾くと、勢いが摩擦で減衰しながら滑り、最後はカードの中心に吸着して止まる。気持ちよさと正確さが両立する。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "中途半端な位置で止まる", on: "滑ってカードの中心に吸着" },
  values: ["loop 8s", "pitch 1.72", "friction 1.9/s"],
};
export default meta;

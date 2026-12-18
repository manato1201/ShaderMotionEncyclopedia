/* インターレース — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "interlacing",
  cat: "shader-post",
  kind: "shader",
  order: 250,
  title: "インターレース",
  aka: ["Interlace", "飛び越し走査", "フィールド"],
  summary:
    "画面を偶数行と奇数行の 2 つのフィールドに分け、交互に描く古いテレビの方式。動く物では 2 つのフィールドの位置がずれて櫛状のギザギザ(コーミング)が出るのが特徴で、レトロな映像の記号になる。",
  loop: 4,
  uses: ["film", "game", "ui"],
  impressions: ["tense", "brisk"],
  compare: { off: "全行を一度に描くプログレッシブ", on: "偶数行・奇数行を交互に描くフィールド" },
  values: [
    "loop 4s",
    "走査線 160 本",
    "フィールド 30 回/s(表示用に間引き)",
    "偶奇の明るさ比 1.0 : 0.55",
    "車の移動 1 ループで 2 往復",
  ],
  related: ["hologram-scan", "film-grain"],
};
export default meta;

/* 暗転から明かりがつく — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "light-reveal",
  cat: "shader-light",
  kind: "shader",
  order: 370,
  title: "暗転から明かりがつく",
  aka: ["Light Reveal", "ライトアップの段取り", "1 灯ずつ起こす"],
  summary: "暗転した舞台に、環境光・キーライト・逆光を 1 灯ずつ順に入れていく。形の影、立体と影、輪郭の順に情報が増えるので、見る人は照明の役割を追いながら主役へ引き込まれる。",
  loop: 8,
  uses: ["film", "product", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "一度に明るくなる", on: "環境光 → キー → 逆光の順" },
  values: ["環境光 0.6〜1.6s", "キー 2.2〜3.2s", "逆光 3.8〜4.6s(×2.2)", "暗転 7.0〜7.8s", "ease smoothstep"],
  related: ["spot-sweep", "sun-arc-shadow", "iris-wipe"]
};
export default meta;

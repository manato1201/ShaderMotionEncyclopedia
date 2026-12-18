/* 調光レンズ(フォトクロミズム) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "photochromism-uv",
  cat: "shader-surface",
  kind: "shader",
  order: 240,
  title: "調光レンズ(フォトクロミズム)",
  aka: ["Photochromism"],
  summary: "紫外線を受けるとレンズが暗くなり、室内では徐々に透明へ戻る。屋外ではサングラス、室内では普通の眼鏡として使える。戻る速さは暗くなる速さより遅い。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "光によらず透明", on: "紫外線で暗くなり室内で戻る" },
  values: ["loop 6s", "透過率 88%→18%", "紫外線 0〜10"],
};
export default meta;

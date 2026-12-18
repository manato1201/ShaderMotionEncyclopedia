/* 連動リグ(ドリブンキー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "driven-keys-mapping",
  cat: "motion-blend",
  kind: "motion",
  order: 110,
  title: "連動リグ(ドリブンキー)",
  aka: ["Driven Keys"],
  summary: "一つの入力(ドライバ)に対応カーブで複数の属性を連動させるリグ技法。デモでは手前のレバーを倒す「握る量」1 つで、ノブから手へ伸びる矢印の先にある中央の手の全関節がそれぞれの比率で曲がり、ボールを握る。左右の半透明の手が開いた状態と握り切った状態の段階を示す。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "関節を一つずつ手で動かす", on: "1 つの入力で全関節が連動" },
  values: ["loop 6s", "ドライバ 0〜100%", "関節比 38° / 48° / 30°"],
};
export default meta;

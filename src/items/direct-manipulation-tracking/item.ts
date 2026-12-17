/* 直接操作の追従 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "direct-manipulation-tracking",
  cat: "uimotion",
  kind: "motion",
  order: 2170,
  title: "直接操作の追従",
  aka: ["Direct Manipulation Tracking"],
  summary: "要素が指に貼り付いて動けば、画面上の物を直接扱っている感覚になる。デモでは主体が経路を辿る様子を、入力への追従の模式として見せる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "要素が遅れてついてくる", on: "入力に一対一で追従" },
  values: ["loop 5s", "count 52 · freq 7", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;

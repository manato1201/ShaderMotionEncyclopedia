/* キー操作の一覧(画面に出す)と、入力欄でキーを奪わないための判定。 */
import { el } from "./dom";

export const DETAIL_KEYS: [key: string, label: string][] = [
  ["Space", "再生・停止"],
  [", .", "コマ送り"],
  ["← →", "前後の項目"],
  ["B", "舞台裏"],
  ["C", "比較"],
  ["L", "ラボ"],
  ["/", "検索"],
  ["Esc", "閉じる"],
];

export function keyList(): HTMLElement {
  const ul = el("ul", "keys");
  ul.setAttribute("aria-label", "キー操作");
  for (const [k, label] of DETAIL_KEYS) {
    const li = el("li");
    li.append(el("kbd", null, k), el("span", null, label));
    ul.append(li);
  }
  return ul;
}

/** 文字を打つ場所・スライダー・ボタンの上ではキーを横取りしない */
export function isTypingTarget(t: EventTarget | null): boolean {
  const e = t as HTMLElement | null;
  if (!e) return false;
  if (e.isContentEditable) return true;
  if (e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement) return true;
  if (e instanceof HTMLInputElement) return e.type !== "checkbox" && e.type !== "radio";
  return false;
}

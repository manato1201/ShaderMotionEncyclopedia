/* 更新情報のページ(#/updates)。src/data/updates.ts の履歴を新しい順に並べる。 */
import { UPDATES } from "../data/updates";
import { el } from "./dom";

export function renderUpdates(main: HTMLElement): void {
  const head = el("div", "list-head");
  head.append(el("p", "eyebrow mono", "UPDATES"), el("h2", "list-title", "更新情報"), el("p", "list-count mono", `${UPDATES.length} 件`));
  const list = el("ul", "updates-list");
  for (const u of UPDATES) {
    const li = el("li", "update-card");
    const time = el("time", "update-date mono", u.date);
    time.dateTime = u.date;
    li.append(time, el("h3", "update-title", u.title), el("p", "update-desc", u.description));
    list.append(li);
  }
  main.append(head, list);
}

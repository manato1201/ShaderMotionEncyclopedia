/* 分類のサイドバー(件数つき)。ホーム・すべて・お気に入りと、種類ごとの分類。件数 0 の分類は「準備中」として薄く出す。 */
import { CATEGORIES } from "../data/categories";
import type { CategoryId, ItemMeta, Kind } from "../data/types";
import { KINDS } from "../data/vocab";
import { clear, el, icon } from "./dom";

export type Route =
  | { name: "home" }
  | { name: "all" }
  | { name: "fav" }
  | { name: "updates" }
  | { name: "cat"; cat: CategoryId };

export function routeHash(r: Route): string {
  return r.name === "cat" ? `#/cat/${r.cat}` : r.name === "home" ? "#/" : `#/${r.name}`;
}

function link(href: string, label: string, count: number | null, current: boolean, ic?: string): HTMLLIElement {
  const li = el("li");
  const a = el("a", "nav-link");
  a.href = href;
  if (ic) a.append(icon(ic, 16));
  a.append(el("span", "nav-label", label));
  if (count !== null) a.append(el("span", "nav-count mono", String(count)));
  if (current) a.setAttribute("aria-current", "page");
  li.append(a);
  return li;
}

export function renderSidebar(nav: HTMLElement, items: ItemMeta[], favCount: number, route: Route): void {
  clear(nav);
  const top = el("ul", "nav-list");
  top.append(
    link("#/", "ホーム", null, route.name === "home", "home"),
    link("#/all", "すべて", items.length, route.name === "all", "grid"),
    link("#/fav", "お気に入り", favCount, route.name === "fav", "star"),
    link("#/updates", "更新情報", null, route.name === "updates", "log"),
  );
  nav.append(top);
  for (const kind of ["shader", "motion"] as Kind[]) {
    const h = el("p", "nav-head mono", KINDS[kind]);
    const ul = el("ul", "nav-list");
    for (const c of CATEGORIES.filter((x) => x.kind === kind)) {
      const n = items.filter((i) => i.cat === c.id).length;
      if (n === 0) {
        const li = el("li");
        const s = el("span", "nav-link is-empty");
        s.title = `${c.examples}(準備中)`;
        s.append(el("span", "nav-label", c.name), el("span", "nav-count mono", "0"));
        li.append(s);
        ul.append(li);
      } else {
        const li = link(`#/cat/${c.id}`, c.name, n, route.name === "cat" && route.cat === c.id);
        li.querySelector("a")!.title = c.examples;
        ul.append(li);
      }
    }
    nav.append(h, ul);
  }
}

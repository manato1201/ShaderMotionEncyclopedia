/* 一覧(カード)とホーム。カードの絵は書き出し済みの代表コマ(public/posters/<id>.webp)。3D は詳細を開いたときだけ。 */
import { CATEGORIES, CATEGORY_BY_ID } from "../data/categories";
import type { ImpressionId, ItemMeta, UseId } from "../data/types";
import { IMPRESSIONS, KINDS, METHOD_LABELS, REQUIRED_METHODS, USES } from "../data/vocab";
import { el, icon, segmented } from "./dom";
import type { Filters } from "./search";
import { favorites } from "./store";

/** 代表コマの画像(npm run posters で書き出す) */
export const posterUrl = (id: string): string => `${import.meta.env.BASE_URL}posters/${id}.webp`;

export function poster(it: ItemMeta, cls = "poster"): HTMLElement {
  const fig = el("div", cls);
  const img = el("img");
  img.src = posterUrl(it.id);
  img.alt = "";
  img.width = 960;
  img.height = 600;
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("error", () => fig.classList.add("is-missing"), { once: true });
  fig.append(img);
  return fig;
}

export function favButton(it: ItemMeta, cls = "fav"): HTMLButtonElement {
  const b = el("button", cls);
  b.type = "button";
  b.append(icon("star", 16));
  const sync = () => {
    const on = favorites.has(it.id);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? `${it.title} をお気に入りから外す` : `${it.title} をお気に入りに入れる`);
    b.title = on ? "お気に入りから外す" : "お気に入りに入れる";
  };
  b.addEventListener("click", (e) => { e.preventDefault(); favorites.toggle(it.id); sync(); });
  sync();
  return b;
}

export function card(it: ItemMeta): HTMLElement {
  const art = el("article", "card");
  const a = el("a", "card-link");
  a.href = `#/item/${it.id}`;
  a.dataset.id = it.id;
  const media = poster(it, "card-media");
  const kind = el("span", `card-kind mono kind--${it.kind}`, it.kind === "shader" ? "SHADER" : "MOTION");
  const loop = el("span", "card-loop mono", `${it.loop}s`);
  media.append(kind, loop);
  const body = el("div", "card-body");
  body.append(
    el("p", "card-cat mono", CATEGORY_BY_ID.get(it.cat)?.name ?? it.cat),
    el("h3", "card-title", it.title),
    el("p", "card-sum", it.summary),
  );
  const m = el("ul", "card-methods mono");
  m.setAttribute("aria-label", "作り方");
  for (const k of REQUIRED_METHODS) m.append(el("li", null, METHOD_LABELS[k]));
  body.append(m);
  // 開く前に選べる手がかり: 用途・印象と、効きどころの数値(詳細の数値チップと同じ値)
  const hints = el("ul", "card-hints");
  hints.setAttribute("aria-label", "用途と印象");
  for (const u of it.uses.slice(0, 2)) hints.append(el("li", "hint hint--use", USES[u]));
  for (const i of it.impressions.slice(0, 1)) hints.append(el("li", "hint hint--imp", IMPRESSIONS[i]));
  if (hints.childElementCount) body.insertBefore(hints, m);
  const vals = el("ul", "card-values mono");
  vals.setAttribute("aria-label", "数値");
  for (const v of it.values.slice(0, 3)) vals.append(el("li", null, v));
  if (vals.childElementCount) body.insertBefore(vals, m);
  a.append(media, body);
  art.append(a, favButton(it));
  return art;
}

export function grid(items: ItemMeta[]): HTMLElement {
  const g = el("div", "cards");
  for (const it of items) g.append(card(it));
  return g;
}

/** 絞り込みの帯 */
export function filterBar(f: Filters, onChange: () => void, onClear: () => void): HTMLElement {
  const bar = el("div", "filters panel");
  bar.dataset.node = "filter";
  bar.dataset.title = "FILTER · 絞り込み";
  const kind = segmented<"" | "shader" | "motion">(
    "種類",
    [{ id: "", label: "すべて" }, { id: "shader", label: KINDS.shader }, { id: "motion", label: KINDS.motion }],
    f.kind,
    (v) => { f.kind = v; kind.set(v); onChange(); },
    "seg seg--small",
  );
  const kindRow = el("div", "filter-row");
  kindRow.append(el("span", "filter-label mono", "種類"), kind.root);
  const chips = <T extends string>(label: string, vocab: Record<T, string>, set: Set<T>) => {
    const row = el("div", "filter-row");
    row.append(el("span", "filter-label mono", label));
    const wrap = el("div", "chips");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", label);
    for (const [id, name] of Object.entries(vocab) as [T, string][]) {
      const b = el("button", "chip", name);
      b.type = "button";
      b.setAttribute("aria-pressed", set.has(id) ? "true" : "false");
      b.addEventListener("click", () => {
        if (set.has(id)) set.delete(id); else set.add(id);
        b.setAttribute("aria-pressed", set.has(id) ? "true" : "false");
        onChange();
      });
      wrap.append(b);
    }
    row.append(wrap);
    return row;
  };
  const clearBtn = el("button", "btn btn--ghost btn--small", "条件をクリア");
  clearBtn.type = "button";
  clearBtn.addEventListener("click", onClear);
  bar.append(kindRow, chips<UseId>("用途", USES, f.uses), chips<ImpressionId>("印象", IMPRESSIONS, f.impressions), clearBtn);
  return bar;
}

export function emptyState(text: string, hint: string): HTMLElement {
  const box = el("div", "empty");
  box.append(el("p", "empty-title", text), el("p", "empty-hint", hint));
  return box;
}

/** ホームの分類の一覧(件数と中身の見当) */
export function categoryOverview(items: ItemMeta[]): HTMLElement {
  const wrap = el("div", "cat-overview");
  for (const kind of ["shader", "motion"] as const) {
    const col = el("section", "cat-col panel");
    col.dataset.title = kind === "shader" ? "INDEX · SHADER" : "INDEX · MOTION";
    col.append(el("h3", "cat-col-title mono", KINDS[kind]));
    const ul = el("ul", "cat-list");
    for (const c of CATEGORIES.filter((x) => x.kind === kind)) {
      const n = items.filter((i) => i.cat === c.id).length;
      const li = el("li", n ? "cat-item" : "cat-item is-empty");
      const inner = n ? el("a", "cat-link") : el("span", "cat-link");
      if (n) (inner as HTMLAnchorElement).href = `#/cat/${c.id}`;
      inner.append(el("span", "cat-name", c.name), el("span", "cat-ex", c.examples), el("span", "cat-n mono", n ? `${n} 件` : "準備中"));
      li.append(inner);
      ul.append(li);
    }
    col.append(ul);
    wrap.append(col);
  }
  return wrap;
}

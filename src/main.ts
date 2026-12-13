/* 入口: 枠(ヘッダー・サイドバー・フッター)・ルーター(ハッシュ)・一覧とホーム・詳細の開閉。 */
import "./styles.css";
import "./node.css";
import { CATEGORY_BY_ID } from "./data/categories";
import { ITEM_BY_ID, ITEMS } from "./data";
import type { ItemMeta } from "./data/types";
import { KINDS } from "./data/vocab";
import { Detail, hasWebGL2 } from "./ui/detail";
import { $, clear, el, icon, prefersReducedMotion } from "./ui/dom";
import { isTypingTarget } from "./ui/keys";
import { card, categoryOverview, emptyState, filterBar, grid, poster } from "./ui/list";
import { bindSitesMenu, renderRelated } from "./ui/related-sites";
import { applyFilters, emptyFilters, isFiltered } from "./ui/search";
import { renderSidebar, routeHash, type Route } from "./ui/sidebar";
import { renderUpdates } from "./ui/updates";
import { applyTheme, favorites, savedTheme } from "./ui/store";
import type { Viewer } from "./viewer/Viewer";
import { mountWires } from "./ui/wires";

/** 「まずはここから」(シェーダーとモーションを交互に 8 件) */
const START_HERE = ["dissolve", "dolly-zoom", "toon-ramp", "spring-settle", "fresnel-rim", "parallax-layers", "edge-outline", "pendulum-wave"];
const HERO_ID = "dissolve";

const state = { route: { name: "home" } as Route, filters: emptyFilters(), lastListHash: "#/" };
let hero: Viewer | null = null;
let heroToken = 0;

const main = $("main");
const nav = $("side-nav");
const search = $<HTMLInputElement>("q");

const detail = new Detail({
  go: (id) => { location.hash = `#/item/${id}`; },
  close: () => {
    detail.hide();
    const back = state.lastListHash;
    if (location.hash !== back) history.replaceState(null, "", back);
    route();
    const id = lastOpened;
    if (id) document.querySelector<HTMLElement>(`.card-link[data-id="${CSS.escape(id)}"]`)?.focus();
  },
  focusSearch: () => { search.focus(); search.select(); },
});
let lastOpened: string | null = null;

function parse(hash: string): { route: Route } | { item: string } {
  const h = hash.replace(/^#\/?/, "");
  const [a, b] = h.split("/");
  if (a === "item" && b) return { item: decodeURIComponent(b) };
  if (a === "all") return { route: { name: "all" } };
  if (a === "fav") return { route: { name: "fav" } };
  if (a === "updates") return { route: { name: "updates" } };
  if (a === "cat" && b && CATEGORY_BY_ID.has(b as never)) return { route: { name: "cat", cat: b as never } };
  return { route: { name: "home" } };
}

/** 今の一覧(前後の項目の順番にも使う) */
function currentList(): ItemMeta[] {
  const r = state.route;
  let base = ITEMS;
  if (r.name === "fav") base = ITEMS.filter((i) => favorites.has(i.id));
  if (r.name === "cat") base = ITEMS.filter((i) => i.cat === r.cat);
  if (r.name === "home") return ITEMS;
  return applyFilters(base, state.filters);
}

let unwire: (() => void) | null = null;
function disposeHero(): void {
  heroToken++;
  hero?.dispose();
  hero = null;
  unwire?.();
  unwire = null;
}

function renderHome(): void {
  const wrap = el("div", "home");
  // 主役デモ
  const heroItem = ITEM_BY_ID.get(HERO_ID)!;
  const sec = el("section", "hero panel");
  sec.dataset.node = "hero";
  sec.dataset.title = "HERO · 主役デモ";
  const stage = el("div", "hero-stage");
  const copy = el("div", "hero-copy");
  copy.append(
    el("p", "eyebrow mono", "SHADER × 3D MOTION REFERENCE"),
    el("h2", "hero-title", "動くデモと、現場の 4 つの作り方で引く。"),
    el("p", "hero-lead", "シェーダーの表現と 3D の動き・カメラワークを、時間で決まるデモ・舞台裏・比較・ラボで確かめ、Three.js・GLSL・HLSL・Houdini の検証済みの作り方へつなぐ参考資料です。"),
  );
  const stats = el("dl", "hero-stats");
  const stat = (k: string, v: string) => { const d = el("div"); d.append(el("dt", "mono", k), el("dd", null, v)); stats.append(d); };
  stat("項目", `${ITEMS.length}`);
  stat("分類", `${new Set(ITEMS.map((i) => i.cat)).size} / 14`);
  stat("作り方", "4 種すべて検証済み");
  const open = el("a", "btn btn--primary", "この見本を開く");
  open.href = `#/item/${HERO_ID}`;
  const all = el("a", "btn", "すべて見る");
  all.href = "#/all";
  const acts = el("div", "hero-actions");
  acts.append(open, all);
  const cap = el("p", "hero-cap mono");
  cap.append(el("span", "dot"), el("span", null, `${heroItem.title} · ${heroItem.loop}s ループ`));
  copy.append(stats, acts);
  stage.append(cap);
  sec.append(stage, copy);
  wrap.append(sec);

  const start = el("section", "block panel");
  start.dataset.node = "start";
  start.dataset.title = "START · まずはここから";
  start.append(el("h2", "block-title", "まずはここから"), el("p", "block-lead", "最初に見る 8 件。シェーダー 4 件とモーション 4 件で、詳細画面の使い方と図鑑の幅がひと通り分かります。"));
  const g = el("ol", "cards cards--start");
  START_HERE.map((id) => ITEM_BY_ID.get(id)).filter((x): x is ItemMeta => !!x).forEach((it, i) => {
    const li = el("li", "start-item");
    li.append(el("span", "start-n mono", String(i + 1).padStart(2, "0")), card(it));
    g.append(li);
  });
  start.append(g);
  wrap.append(start);

  const cats = el("section", "block panel");
  cats.dataset.node = "index";
  cats.dataset.title = "INDEX · 分類";
  cats.append(el("h2", "block-title", "分類"), el("p", "block-lead", "シェーダー 7 分類・3D モーション 7 分類。"));
  cats.append(categoryOverview(ITEMS));
  wrap.append(cats);
  main.append(wrap);
  unwire = mountWires(wrap); // パネル(ノード)同士をワイヤーでつなぐ

  // 主役デモ: 動きを減らす設定・WebGL なしのときは静止画
  const token = ++heroToken;
  const still = () => { stage.prepend(poster(heroItem, "hero-poster")); };
  if (!hasWebGL2() || prefersReducedMotion()) { still(); return; }
  void Promise.all([import("./viewer/Viewer"), import("./demos")]).then(async ([{ Viewer }, { loadDemo }]) => {
    const demo = await loadDemo(HERO_ID);
    if (token !== heroToken) return;
    try {
      const v = Viewer.create(stage, demo, {
        mode: "embed", loop: heroItem.loop, compareLabels: heroItem.compare, title: heroItem.title, reducedMotion: false,
        maxHeight: () => window.innerHeight * 0.62,
      });
      v.setLab({ vignette: 0.45 });
      hero = v;
    } catch {
      still();
    }
  }).catch(() => still());
}

function renderList(): void {
  const r = state.route;
  const head = el("div", "list-head");
  const title =
    r.name === "all" ? "すべて" : r.name === "fav" ? "お気に入り" : r.name === "cat" ? CATEGORY_BY_ID.get(r.cat)!.name : "";
  const h = el("h2", "list-title", title);
  const eyebrow = r.name === "cat" ? el("p", "eyebrow mono", `${KINDS[CATEGORY_BY_ID.get(r.cat)!.kind]} · ${CATEGORY_BY_ID.get(r.cat)!.examples}`) : null;
  const items = currentList();
  const count = el("p", "list-count mono", isFiltered(state.filters) ? `${items.length} 件(絞り込み中)` : `${items.length} 件`);
  count.setAttribute("role", "status");
  if (eyebrow) head.append(eyebrow);
  head.append(h, count);
  main.append(head);
  main.append(filterBar(state.filters, () => render(), () => { state.filters = emptyFilters(); search.value = ""; render(); }));
  if (items.length) main.append(grid(items));
  else if (r.name === "fav" && !isFiltered(state.filters)) main.append(emptyState("お気に入りはまだありません", "カードや詳細の ☆ を押すと、ここに集まります(このブラウザにだけ保存されます)。"));
  else main.append(emptyState("条件に合う項目がありません", "検索語や絞り込みを減らしてみてください。"));
}

function render(): void {
  disposeHero();
  clear(main);
  renderSidebar(nav, ITEMS, favorites.all().size, state.route);
  if (state.route.name === "updates") renderUpdates(main);
  else if (state.route.name === "home" && !state.filters.q.trim()) renderHome();
  else renderList();
}

function route(): void {
  const p = parse(location.hash);
  if ("item" in p) {
    const it = ITEM_BY_ID.get(p.item);
    if (!it) { history.replaceState(null, "", "#/"); route(); return; }
    if (!main.childElementCount) render(); // 直接開いたときは下に一覧を出す
    disposeHero();
    lastOpened = it.id;
    detail.show(it, currentList().length ? currentList() : ITEMS);
    document.title = `${it.title} — シェーダー・3Dモーション図鑑`;
    return;
  }
  if (detail.isOpen) detail.hide();
  state.route = p.route;
  state.lastListHash = routeHash(p.route);
  document.title = p.route.name === "updates" ? "更新情報 — シェーダー・3Dモーション図鑑" : "シェーダー・3Dモーション図鑑";
  render();
}

/* ---------------- 枠 ---------------- */
/** サイドの一覧が画面より背が高いときは追従をやめる(中でスクロールさせないため。styles.css の .side[data-tall]) */
function fitSide(): void {
  const tall = nav.scrollHeight > window.innerHeight - 64;
  if (tall) nav.dataset.tall = "";
  else delete nav.dataset.tall;
}

function init(): void {
  fitSide();
  window.addEventListener("resize", fitSide);
  new ResizeObserver(fitSide).observe(nav);
  applyTheme(savedTheme());
  const themeBtn = $<HTMLButtonElement>("theme");
  const syncTheme = () => {
    const dark = document.documentElement.getAttribute("data-theme") !== "light";
    themeBtn.replaceChildren(icon(dark ? "moon" : "sun", 16), el("span", "btn-text", dark ? "ダーク" : "ライト"));
    themeBtn.setAttribute("aria-label", `表示テーマ: ${dark ? "ダーク" : "ライト"}(押すと切り替え)`);
  };
  themeBtn.addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light", true);
    syncTheme();
  });
  syncTheme();

  renderRelated($("related-list"), false);
  renderRelated($("sites-list"), true);
  bindSitesMenu($("sites"), $<HTMLButtonElement>("sites-btn"), $("sites-panel"));

  search.addEventListener("input", () => {
    state.filters.q = search.value;
    if (parse(location.hash) && state.route.name === "home" && search.value.trim()) {
      state.route = { name: "all" };
      history.replaceState(null, "", "#/all");
      state.lastListHash = "#/all";
    }
    render();
  });
  search.addEventListener("keydown", (e) => { if (e.key === "Escape" && search.value) { search.value = ""; state.filters.q = ""; render(); } });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !detail.isOpen && !isTypingTarget(e.target) && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      search.focus();
      search.select();
    }
  });
  favorites.onChange(() => {
    renderSidebar(nav, ITEMS, favorites.all().size, state.route);
    if (state.route.name === "fav" && !detail.isOpen) render();
  });
  const navToggle = $<HTMLButtonElement>("nav-toggle");
  navToggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("a")) { document.body.classList.remove("nav-open"); navToggle.setAttribute("aria-expanded", "false"); }
  });
  window.addEventListener("hashchange", route);
  route();
}

init();

// 開発時だけ: verify:ux がビューアの数と破棄の結果を読む口(本番のビルドでは消える)
if (import.meta.env.DEV) {
  void import("./viewer/Viewer").then((m) => Object.assign(window, { __sme: { stats: m.viewerStats } }));
}

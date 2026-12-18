/* 詳細(ダイアログ)。左: 視点・比較・デモ・再生・ラボ。右: 説明・作り方。
   3D は WebGL 2 が使えるときだけ読み込む。使えない・失敗したときは代表コマの静止画と説明に切り替え、ページは壊さない。
   閉じる・前後へ移るたびにビューアを破棄し、WebGL のコンテキストとジオメトリ・テクスチャを解放する。 */
import { CATEGORY_BY_ID } from "../data/categories";
import { ITEM_BY_ID, ITEMS, loadItem, loadMethodCode } from "../data";
import { mountWires } from "./wires";
import type { Item, ItemMeta, MethodId, RequiredMethodId } from "../data/types";
import { IMPRESSIONS, KINDS, METHOD_LABELS, OPTIONAL_METHODS, REQUIRED_METHODS, USES, VERIFIED_HOW } from "../data/vocab";
import type { LabState } from "../viewer/lab-spec";
import type { CompareMode, Viewer, ViewMode } from "../viewer/Viewer";
import { highlight } from "./code";
import { button, clear, copyText, el, icon, prefersReducedMotion } from "./dom";
import { isTypingTarget, keyList } from "./keys";
import { favButton, poster } from "./list";

type Settings = { view: ViewMode; compare: CompareMode; speed: number; lab: LabState | null; labOpen: boolean };

let webgl2: boolean | null = null;
export function hasWebGL2(): boolean {
  if (webgl2 !== null) return webgl2;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    webgl2 = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl2 = false;
  }
  return webgl2;
}

export type DetailHost = {
  /** 前後の項目へ(ハッシュを変える) */
  go(id: string): void;
  /** 閉じる(一覧のハッシュへ戻す) */
  close(): void;
  /** 検索へ */
  focusSearch(): void;
};

export class Detail {
  readonly dialog: HTMLDialogElement;
  private stage!: HTMLElement;
  private info!: HTMLElement;
  private viewer: Viewer | null = null;
  private disposers: (() => void)[] = [];
  private item: ItemMeta | null = null;
  private list: ItemMeta[] = [];
  private token = 0;
  private settings: Settings = { view: "camera", compare: "on", speed: 1, lab: null, labOpen: false };
  private labPanel: { root: HTMLElement; sync(): void } | null = null;

  constructor(private readonly host: DetailHost) {
    this.dialog = el("dialog", "detail");
    this.dialog.setAttribute("aria-labelledby", "d-title");
    document.body.append(this.dialog);
    this.dialog.addEventListener("cancel", (e) => { e.preventDefault(); this.host.close(); });
    this.dialog.addEventListener("keydown", (e) => this.onKey(e));
    // 背景(ダイアログの外)のクリックで閉じる
    this.dialog.addEventListener("click", (e) => { if (e.target === this.dialog) this.host.close(); });
  }

  get isOpen(): boolean {
    return this.dialog.open;
  }
  get currentId(): string | null {
    return this.item?.id ?? null;
  }

  show(item: ItemMeta, list: ItemMeta[]): void {
    this.list = list.some((i) => i.id === item.id) ? list : [item];
    if (this.item?.id === item.id && this.dialog.open) return;
    this.teardown();
    this.item = item;
    clear(this.dialog);
    const frame = el("div", "detail-frame");
    this.stage = el("section", "d-stage");
    this.stage.setAttribute("aria-label", "デモ");
    this.info = el("article", "d-info");
    frame.append(this.stage, this.info);
    // 狭い画面では右の欄が下へ回るので、閉じるボタンを右上に浮かせて常に押せるようにする
    const floatClose = button({ label: "閉じる", icon: "close", cls: "btn btn--icon d-close-float", onClick: () => this.host.close() });
    this.dialog.append(frame, floatClose);
    const slots = this.renderInfo(item);
    if (!this.dialog.open) this.dialog.showModal();
    void this.fillInfo(item, slots);
    // パネル(ノード)同士をワイヤーでつなぐ
    this.disposers.push(mountWires(this.stage), mountWires(this.info));
    this.info.scrollTop = 0;
    void this.renderStage(item);
  }

  hide(): void {
    this.teardown();
    this.item = null;
    if (this.dialog.open) this.dialog.close();
    clear(this.dialog);
  }

  private teardown(): void {
    this.token++;
    if (this.viewer) {
      this.settings.view = this.viewer.view;
      this.settings.compare = this.viewer.compare;
      this.settings.speed = this.viewer.speed;
      this.settings.lab = this.viewer.labForNext();
    }
    for (const d of this.disposers) d();
    this.disposers = [];
    this.viewer?.dispose();
    this.viewer = null;
    this.labPanel = null;
  }

  /* ---------------- 左: デモ ---------------- */
  private async renderStage(it: ItemMeta): Promise<void> {
    const token = this.token;
    const st = this.stage;
    const toolbar = el("div", "d-toolbar");
    const viewport = el("div", "d-viewport panel");
    viewport.dataset.node = "viewport";
    viewport.dataset.title = "VIEWPORT · デモ";
    const hint = el("p", "d-hint", "舞台裏はドラッグで回転・ホイールで拡大縮小。橙の枠がカメラの画角、水色の点線と矢印がカメラの通り道です。");
    st.append(toolbar, viewport, hint);

    const fallback = (reason: string) => {
      clear(toolbar);
      clear(viewport);
      viewport.classList.add("is-fallback");
      const box = el("div", "fallback");
      box.append(poster(it, "fallback-img"));
      const msg = el("div", "fallback-msg");
      msg.append(el("strong", null, "この環境では 3D のデモを表示できません"), el("p", null, reason));
      box.append(msg);
      viewport.append(box);
      hint.hidden = true;
    };
    if (!hasWebGL2()) {
      fallback("WebGL 2 が使えないため、代表コマの静止画を表示しています。説明と作り方はそのまま読めます。");
      return;
    }
    viewport.append(el("div", "d-loading mono", "LOADING"));
    try {
      const [{ Viewer }, { loadDemo }, { viewControls }, { createPlayer }, { createLab }] = await Promise.all([
        import("../viewer/Viewer"),
        import("../demos"),
        import("../viewer/Compare"),
        import("../viewer/Player"),
        import("../viewer/Lab"),
      ]);
      const demo = await loadDemo(it.id);
      if (token !== this.token) return;
      clear(viewport);
      const v = Viewer.create(viewport, demo, {
        mode: "full",
        loop: it.loop,
        compareLabels: it.compare,
        title: it.title,
        reducedMotion: prefersReducedMotion(),
        maxHeight: () => Math.max(220, window.innerHeight * (window.innerWidth < 1100 ? 0.5 : 0.62)),
      });
      this.viewer = v;
      v.setSpeed(this.settings.speed);
      if (this.settings.lab) v.setLab({ ...this.settings.lab, ...v.labOverrides });
      v.setView(this.settings.view);
      v.setCompare(this.settings.compare);
      this.disposers.push(v.on("lost", () => fallback("WebGL のコンテキストが失われました。ページを読み込み直すと戻ります。")));

      const ctl = viewControls(
        { view: v.view, compare: v.compare },
        it.compare,
        (x) => { v.setView(x); ctl.view.set(x); },
        (x) => { v.setCompare(x); ctl.compare.set(x); },
      );
      const labBtn = button({ label: "ラボ(L)", icon: "lab", text: "ラボ", cls: "btn btn--lab" });
      const lab = createLab(v, it.id);
      this.labPanel = lab;
      lab.root.hidden = !this.settings.labOpen;
      labBtn.setAttribute("aria-expanded", String(this.settings.labOpen));
      labBtn.addEventListener("click", () => this.toggleLab(labBtn));
      toolbar.append(ctl.view.root, ctl.compare.root, el("span", "grow"), labBtn);
      const player = createPlayer(v);
      st.append(player.root, lab.root, keyList());
      this.disposers.push(player.dispose, lab.dispose, v.on("state", () => { ctl.view.set(v.view); ctl.compare.set(v.compare); }));
      this.labButton = labBtn;
    } catch (err) {
      if (token !== this.token) return;
      console.warn(err);
      this.viewer?.dispose();
      this.viewer = null;
      fallback("3D のデモを始められませんでした(WebGL の初期化に失敗)。代表コマの静止画を表示しています。");
    }
  }
  private labButton: HTMLButtonElement | null = null;

  private toggleLab(btn: HTMLButtonElement | null = this.labButton): void {
    if (!this.labPanel) return;
    this.settings.labOpen = this.labPanel.root.hidden === true;
    this.labPanel.root.hidden = !this.settings.labOpen;
    btn?.setAttribute("aria-expanded", String(this.settings.labOpen));
    if (this.settings.labOpen) {
      this.labPanel.sync();
      this.labPanel.root.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }

  /* ---------------- 右: 説明 ---------------- */
  /** 一覧の項目(meta)だけで描ける所を描き、文章と作り方は差し込む場所(slots)を返す */
  private renderInfo(it: ItemMeta): { methodsDd: HTMLElement; body: HTMLElement } {
    const box = this.info;
    const idx = this.list.findIndex((i) => i.id === it.id);
    const prev = this.list[(idx - 1 + this.list.length) % this.list.length]!;
    const next = this.list[(idx + 1) % this.list.length]!;
    const nav = el("div", "d-nav");
    const prevB = button({ label: `前の項目: ${prev.title}(←)`, icon: "prev", cls: "btn btn--icon", onClick: () => this.host.go(prev.id) });
    const nextB = button({ label: `次の項目: ${next.title}(→)`, icon: "next", cls: "btn btn--icon", onClick: () => this.host.go(next.id) });
    if (this.list.length < 2) { prevB.disabled = true; nextB.disabled = true; }
    const pos = el("span", "d-pos mono", `${idx + 1} / ${this.list.length}`);
    const close = button({ label: "閉じる(Esc)", icon: "close", cls: "btn btn--icon d-close", onClick: () => this.host.close() });
    nav.append(prevB, pos, nextB, el("span", "grow"), favButton(it, "fav fav--detail"), close);

    const cat = CATEGORY_BY_ID.get(it.cat);
    const eyebrow = el("p", "d-cat mono", `${cat?.name ?? it.cat} · ${KINDS[it.kind]}`);
    const h = el("h2", "d-title", it.title);
    h.id = "d-title";
    const panel = (cls: string, node: string, title: string) => {
      const p = el("section", `panel ${cls}`);
      p.dataset.node = node;
      p.dataset.title = title;
      return p;
    };
    // 見出しの帯の番号は全項目の中の順番
    const no = String(ITEMS.findIndex((x) => x.id === it.id) + 1).padStart(3, "0");
    const head = panel("d-head", "item", `ITEM · SME-${no}`);
    head.append(eyebrow, h);
    if (it.aka?.length) head.append(el("p", "d-aka", `別名: ${it.aka.join(" / ")}`));
    head.append(el("p", "d-summary", it.summary));
    box.append(nav, head);

    const dl = el("dl", "d-meta");
    const row = (k: string, v: string | HTMLElement) => {
      const d = el("div");
      d.append(el("dt", "mono", k));
      const dd = el("dd");
      if (typeof v === "string") dd.textContent = v; else dd.append(v);
      d.append(dd);
      dl.append(d);
    };
    row("ループ", `${it.loop}s`);
    row("用途", it.uses.map((u) => USES[u]).join(" · "));
    row("印象", it.impressions.map((i) => IMPRESSIONS[i]).join(" · "));
    const methodsLine = el("span", "d-methods-line", REQUIRED_METHODS.map((k) => METHOD_LABELS[k]).join(" · "));
    row("作り方", methodsLine);
    const spec = panel("d-spec", "spec", "SPEC · 仕様");
    spec.append(dl);
    box.append(spec);

    const chips = el("ul", "d-chips mono");
    chips.setAttribute("aria-label", "数値");
    for (const v of it.values) {
      // 押すと、その数値(「名前 値」の値の部分)だけをコピーする
      const li = el("li", null);
      const b = el("button", "chip-copy", v);
      b.type = "button";
      const val = v.trim().split(/\s+/).pop() ?? v;
      b.title = `押すと「${val}」をコピー`;
      b.addEventListener("click", async () => {
        const ok = await copyText(val);
        b.classList.toggle("is-copied", ok);
        window.setTimeout(() => b.classList.remove("is-copied"), 1200);
      });
      li.append(b);
      chips.append(li);
    }
    spec.append(chips);

    // 文章と作り方(notes.ts とコードのファイル)は読み込んでから、ここへ差し込む
    const body = el("div", "d-body");
    body.append(el("p", "d-loading-text mono", "LOADING NOTES…"));
    box.append(body);
    if (it.related?.length) {
      const rel = panel("d-rel", "related", "RELATED · 関連");
      rel.append(el("h3", "d-h", "関連"));
      const ul = el("ul", "d-related");
      for (const id of it.related) {
        const r = ITEM_BY_ID.get(id) ?? null;
        const a = el("a", "d-related-link");
        a.href = `#/item/${id}`;
        a.append(el("span", "mono", CATEGORY_BY_ID.get(r?.cat ?? it.cat)?.name ?? ""), el("span", null, r?.title ?? id));
        const li = el("li");
        li.append(a);
        ul.append(li);
      }
      rel.append(ul);
      box.append(rel);
    }
    return { methodsDd: methodsLine, body };
  }

  /** 文章(notes.ts)と作り方のコードを読み込んで差し込む。途中で別の項目へ移ったら何もしない */
  private async fillInfo(meta: ItemMeta, slots: { methodsDd: HTMLElement; body: HTMLElement }): Promise<void> {
    const token = this.token;
    let it: Item;
    let codes: Partial<Record<RequiredMethodId, string>>;
    try {
      it = await loadItem(meta.id);
      codes = await loadMethodCode(it);
    } catch (e) {
      if (token !== this.token) return;
      slots.body.replaceChildren(el("p", "fallback-msg", `説明を読み込めませんでした(${String((e as Error).message ?? e)})`));
      return;
    }
    if (token !== this.token) return;
    const methodsLine = slots.methodsDd;
    methodsLine.replaceChildren();
    const all: MethodId[] = [...REQUIRED_METHODS, ...OPTIONAL_METHODS.filter((k) => it.methods[k])];
    all.forEach((k, i) => {
      const m = it.methods[k]!;
      if (i) methodsLine.append(document.createTextNode(" · "));
      const s = el("span", m.verified ? "is-verified" : "is-unverified", METHOD_LABELS[k]);
      s.title = m.verified ? `検証済み: ${VERIFIED_HOW[k]}` : "未検証";
      methodsLine.append(s);
    });
    const panel = (cls: string, node: string, title: string) => {
      const p = el("section", `panel ${cls}`);
      p.dataset.node = node;
      p.dataset.title = title;
      return p;
    };
    const box = slots.body;
    box.replaceChildren();
    const cards = el("div", "d-cards");
    const c1 = el("section", "d-card d-card--look");
    c1.append(el("h3", "mono", "見るポイント"), el("p", null, it.lookFor));
    const c2 = el("section", "d-card d-card--caution");
    c2.append(el("h3", "mono", "使うときの注意"), el("p", null, it.caution));
    cards.append(c1, c2);
    const notes = panel("d-notes", "notes", "NOTES · 見る所と注意");
    notes.append(cards);
    box.append(notes);

    const tips = panel("d-tipsec", "tips", "TIPS · 真似するときのポイント");
    tips.append(el("h3", "d-h", "真似するときのポイント"));
    const ol = el("ol", "d-tips");
    it.tips.forEach((t, i) => {
      const li = el("li");
      li.append(el("span", "d-tip-n mono", String(i + 1).padStart(2, "0")), el("span", null, t));
      ol.append(li);
    });
    tips.append(ol);
    box.append(tips);
    box.append(this.methodsSection(it, codes));
    if (it.refs?.length) {
      box.append(el("h3", "d-h", "出典"));
      const ul = el("ul", "d-refs");
      for (const r of it.refs) {
        const a = el("a", null, r.title);
        a.href = r.url;
        a.rel = "noopener";
        a.target = "_blank";
        const li = el("li");
        li.append(a);
        ul.append(li);
      }
      box.append(ul);
    }
  }

  private methodsSection(it: Item, codes: Partial<Record<RequiredMethodId, string>>): HTMLElement {
    // 必須 4 種はファイルから読み込んだコード、任意 3 種は notes.ts に書いた短いコード
    const codeOf = (k: MethodId): string | undefined => (k in codes ? codes[k as RequiredMethodId] : it.methods[k]?.code);
    const sec = el("section", "panel d-methods");
    sec.dataset.node = "methods";
    sec.dataset.title = "METHODS · 作り方";
    const head = el("div", "d-methods-head");
    head.append(el("h3", "d-h", "作り方"));
    const status = el("span", "copy-status", "");
    status.setAttribute("role", "status");
    const copyB = button({ label: "コードをコピー", icon: "copy", text: "コピー", cls: "btn btn--ghost btn--small" });
    head.append(status, copyB);
    const tabs = el("div", "tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "作り方");
    const panel = el("div", "tab-panel");
    panel.setAttribute("role", "tabpanel");
    panel.tabIndex = 0;
    const keys: MethodId[] = [...REQUIRED_METHODS, ...OPTIONAL_METHODS.filter((k) => it.methods[k])];
    let current: MethodId = "three";
    const btns = keys.map((k) => {
      const b = el("button", "tab", METHOD_LABELS[k]);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.id = `tab-${k}`;
      if (!it.methods[k]!.verified) b.append(el("span", "tab-flag mono", "未検証"));
      b.addEventListener("click", () => select(k));
      b.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        e.stopPropagation();
        const n = keys[(keys.indexOf(k) + d + keys.length) % keys.length]!;
        select(n);
        btns[keys.indexOf(n)]!.focus();
      });
      tabs.append(b);
      return b;
    });
    const select = (k: MethodId) => {
      current = k;
      btns.forEach((b, i) => {
        const on = keys[i] === k;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", `tab-${k}`);
      const m = it.methods[k]!;
      clear(panel);
      const badge = el("p", m.verified ? "verified" : "verified verified--no");
      badge.append(icon(m.verified ? "check" : "close", 14), el("span", null, m.verified ? `検証済み: ${VERIFIED_HOW[k]}` : "未検証(手順と要点の文章です)"));
      panel.append(badge);
      if (m.steps?.length) {
        const ol = el("ol", "steps");
        for (const s of m.steps) ol.append(el("li", null, s));
        panel.append(ol);
      }
      const code = codeOf(k);
      if (code) panel.append(highlight(code, m.lang));
      if (m.notes) panel.append(el("p", "method-notes", m.notes));
      copyB.disabled = !code;
    };
    copyB.addEventListener("click", async () => {
      const code = codeOf(current);
      if (!code) return;
      const ok = await copyText(code);
      status.textContent = ok ? "✓ コピーしました" : "コピーできませんでした";
      copyB.classList.toggle("is-copied", ok);
      window.setTimeout(() => { status.textContent = ""; copyB.classList.remove("is-copied"); }, 1800);
    });
    select("three");
    sec.append(head, tabs, panel);
    return sec;
  }

  /* ---------------- キー ---------------- */
  private onKey(e: KeyboardEvent): void {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (isTypingTarget(e.target)) return;
    const v = this.viewer;
    const onButton = e.target instanceof HTMLButtonElement;
    const k = e.key;
    if (k === " " && !onButton) {
      e.preventDefault();
      v?.toggle();
    } else if (k === "," && v) { e.preventDefault(); v.step(-1); }
    else if (k === "." && v) { e.preventDefault(); v.step(1); }
    else if ((k === "ArrowLeft" || k === "ArrowRight") && !(e.target as HTMLElement).closest?.("[role=tablist],[role=group]")) {
      if (this.list.length < 2 || !this.item) return;
      e.preventDefault();
      const idx = this.list.findIndex((i) => i.id === this.item!.id);
      const n = this.list[(idx + (k === "ArrowLeft" ? -1 : 1) + this.list.length) % this.list.length]!;
      this.host.go(n.id);
    } else if ((k === "b" || k === "B") && v) {
      e.preventDefault();
      v.setView(v.view === "backstage" ? "camera" : "backstage");
    } else if ((k === "c" || k === "C") && v) {
      e.preventDefault();
      const order: CompareMode[] = ["off", "on", "split"];
      v.setCompare(order[(order.indexOf(v.compare) + 1) % order.length]!);
    } else if (k === "l" || k === "L") {
      e.preventDefault();
      this.toggleLab();
    } else if (k === "/") {
      e.preventDefault();
      this.host.close();
      this.host.focusSearch();
    }
  }
}

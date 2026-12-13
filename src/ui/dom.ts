/* DOM の小さな部品。データの文字列は必ず textContent で入れる(innerHTML は使わない)。 */

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string | null,
  text?: string | null,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export function clear(node: Element): void {
  node.replaceChildren();
}

export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const e = document.getElementById(id);
  if (!e) throw new Error(`#${id} がない`);
  return e as T;
};

/** 自作のアイコン(線の SVG)。d は固定の文字列だけ(データは入れない) */
const ICONS: Record<string, string[]> = {
  play: ["M7 5.5v13l11-6.5z"],
  pause: ["M7.5 5.5h3v13h-3z", "M13.5 5.5h3v13h-3z"],
  restart: ["M4.5 12a7.5 7.5 0 1 0 2.2-5.3", "M4.5 4.5v4h4"],
  prev: ["M15 6l-6 6 6 6"],
  next: ["M9 6l6 6-6 6"],
  stepBack: ["M7 6v12", "M18 6l-8 6 8 6z"],
  stepFwd: ["M17 6v12", "M6 6l8 6-8 6z"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  lab: [
    "M9.5 3.5h5",
    "M10.5 3.5v6l-5 8.5a1.6 1.6 0 0 0 1.4 2.5h10.2a1.6 1.6 0 0 0 1.4-2.5l-5-8.5v-6",
    "M7.5 15h9",
  ],
  star: [
    "M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z",
  ],
  sun: [
    "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
    "M12 2.5v2",
    "M12 19.5v2",
    "M2.5 12h2",
    "M19.5 12h2",
    "M5.3 5.3l1.4 1.4",
    "M17.3 17.3l1.4 1.4",
    "M5.3 18.7l1.4-1.4",
    "M17.3 6.7l1.4-1.4",
  ],
  moon: ["M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"],
  search: ["M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12z", "M15 15l5 5"],
  copy: ["M9 9h10v10H9z", "M5 15V5h10"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  home: ["M4 11l8-6.5 8 6.5", "M6.5 9.5V19h11V9.5"],
  grid: [
    "M4.5 4.5h6v6h-6z",
    "M13.5 4.5h6v6h-6z",
    "M4.5 13.5h6v6h-6z",
    "M13.5 13.5h6v6h-6z",
  ],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  log: ["M5 5h14", "M5 10h14", "M5 15h9", "M5 20h6"],
};

export function icon(
  name: keyof typeof ICONS | string,
  size = 18,
): SVGSVGElement {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.classList.add("icon");
  for (const d of ICONS[name] ?? []) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    svg.append(p);
  }
  return svg;
}

/** アイコン+文字(またはアイコンだけ)のボタン */
export function button(opts: {
  label: string;
  icon?: string;
  text?: string | null;
  cls?: string;
  title?: string;
  onClick?: (e: MouseEvent) => void;
}): HTMLButtonElement {
  const b = el("button", opts.cls ?? "btn");
  b.type = "button";
  if (opts.icon) b.append(icon(opts.icon));
  if (opts.text) b.append(el("span", null, opts.text));
  if (!opts.text) b.setAttribute("aria-label", opts.label);
  b.title = opts.title ?? opts.label;
  if (opts.onClick) b.addEventListener("click", opts.onClick);
  return b;
}

/** 押しボタンの群(1 つだけ選ぶ)。aria-pressed で状態を出す */
export function segmented<T extends string>(
  label: string,
  options: { id: T; label: string; title?: string }[],
  value: T,
  onChange: (v: T) => void,
  cls = "seg",
): { root: HTMLDivElement; set(v: T): void } {
  const root = el("div", cls);
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", label);
  const btns = options.map((o) => {
    const b = el("button", null, o.label);
    b.type = "button";
    b.dataset.value = o.id;
    if (o.title) b.title = o.title;
    b.addEventListener("click", () => onChange(o.id));
    root.append(b);
    return b;
  });
  const set = (v: T) =>
    btns.forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.value === v ? "true" : "false"),
    );
  set(value);
  return { root, set };
}

export function prefersReducedMotion(): boolean {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
}

/** クリップボードへ(使えなければ選択して execCommand) */
export async function copyText(s: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch {
    const ta = el("textarea");
    ta.value = s;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    let ok: boolean;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

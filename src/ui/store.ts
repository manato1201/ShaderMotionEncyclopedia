/* ブラウザに保存する物(お気に入り・テーマ)。読み書きは try/catch。保存できなくても動く。 */

const FAV_KEY = "sme.fav";
const THEME_KEY = "sme.theme";

function get(k: string): string | null {
  try {
    return window.localStorage.getItem(k);
  } catch {
    return null;
  }
}
function set(k: string, v: string): void {
  try {
    window.localStorage.setItem(k, v);
  } catch {
    /* 保存できなくても続ける */
  }
}

let favs: Set<string> | null = null;
const listeners = new Set<() => void>();

function load(): Set<string> {
  if (favs) return favs;
  let arr: unknown;
  try {
    arr = JSON.parse(get(FAV_KEY) ?? "[]");
  } catch {
    arr = [];
  }
  favs = new Set(
    Array.isArray(arr)
      ? arr.filter((x): x is string => typeof x === "string")
      : [],
  );
  return favs;
}

export const favorites = {
  has: (id: string): boolean => load().has(id),
  all: (): Set<string> => new Set(load()),
  toggle(id: string): boolean {
    const s = load();
    if (s.has(id)) s.delete(id);
    else s.add(id);
    set(FAV_KEY, JSON.stringify([...s]));
    for (const l of listeners) l();
    return s.has(id);
  },
  onChange(cb: () => void): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};

export type Theme = "dark" | "light";
/** 既定はダーク。保存があればそれを使う */
export function savedTheme(): Theme {
  const t = get(THEME_KEY);
  return t === "light" ? "light" : "dark";
}
export function applyTheme(t: Theme, save = false): void {
  document.documentElement.setAttribute("data-theme", t);
  if (save) set(THEME_KEY, t);
}

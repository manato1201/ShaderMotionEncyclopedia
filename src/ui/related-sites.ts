/* 関連サイト(ヘッダーのメニューとフッター)。HoudiniReference の RELATED_SITES・bindSitesMenu と同じ挙動・同じ URL。
   この図鑑は「いま見ているサイト」としてリンクにしない(公開 URL は未定)。一覧の元はこの 1 か所だけ。 */
import { clear, el } from "./dom";

type Site = { name: string; desc: string; url: string; self?: boolean };

export const RELATED_SITES: Site[] = [
  { name: "シェーダー・3Dモーション図鑑", desc: "シェーダーと 3D の動きを、動くデモと 4 つの作り方で引く", url: "https://shader-motion-encyclopedia.pages.dev", self: true },
  { name: "Houdini リファレンス", desc: "Tips・ニュース・リファレンスを自動で集めて見る", url: "https://houdini-reference.vercel.app" },
  { name: "アルゴリズム図鑑", desc: "動きを 1 コマずつ再生して学ぶ", url: "https://the-algorithm-illustrated.vercel.app" },
  { name: "基礎学習図鑑", desc: "言語・IT・DCC の土台を手順の図で", url: "https://foundations-encyclopedia.vercel.app" },
  { name: "色彩図鑑", desc: "色と図形の図鑑・色彩検定の対策", url: "https://color-encyclopedia.vercel.app" },
];

function safeHref(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

function isCurrentSite(site: Site): boolean {
  if (site.self) return true;
  try { return !!site.url && new URL(site.url).origin === location.origin; } catch { return false; }
}

/** フッターとメニューで同じ一覧を作る。withDesc: 各サイトの一言も出す */
export function renderRelated(ul: HTMLElement, withDesc: boolean): void {
  clear(ul);
  for (const site of RELATED_SITES) {
    const li = el("li");
    const href = safeHref(site.url);
    if (isCurrentSite(site)) {
      const cur = el("span", "rel-item rel-current", site.name);
      cur.setAttribute("aria-current", "true");
      li.append(cur, el("span", "rel-note", "いま見ているサイト"));
    } else if (href) {
      const a = el("a", "rel-item rel-link");
      a.href = href;
      a.rel = "noopener";
      if (withDesc) {
        a.append(el("span", "rel-name", site.name));
        if (site.desc) a.append(el("span", "rel-note", site.desc));
      } else a.textContent = site.name;
      li.append(a);
    } else {
      li.append(el("span", "rel-item", site.name));
    }
    ul.append(li);
  }
}

/** ヘッダーの「関連サイト」メニュー(開示パターン)。Esc・外側のクリック・フォーカスが外れると閉じる。↑↓/Home/End で項目を移動 */
export function bindSitesMenu(root: HTMLElement, btn: HTMLButtonElement, panel: HTMLElement): void {
  const links = () => Array.from(panel.querySelectorAll<HTMLAnchorElement>("a"));
  const setOpen = (open: boolean, focusBtn: boolean) => {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open && focusBtn) btn.focus();
  };
  const isOpen = () => !panel.hidden;
  const focusAt = (i: number) => {
    const l = links();
    if (l.length) l[(i + l.length) % l.length]!.focus();
  };
  btn.addEventListener("click", () => setOpen(!isOpen(), false));
  root.addEventListener("keydown", (e) => {
    const l = links();
    const idx = l.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "Escape" && isOpen()) { e.preventDefault(); e.stopPropagation(); setOpen(false, true); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen()) setOpen(true, false);
      focusAt(idx < 0 ? 0 : idx + 1);
    } else if (e.key === "ArrowUp") {
      if (!isOpen()) return;
      e.preventDefault();
      if (idx <= 0) btn.focus(); else focusAt(idx - 1);
    } else if (e.key === "Home" && isOpen() && idx >= 0) { e.preventDefault(); focusAt(0); }
    else if (e.key === "End" && isOpen() && idx >= 0) { e.preventDefault(); focusAt(l.length - 1); }
  });
  document.addEventListener("pointerdown", (e) => {
    if (isOpen() && !root.contains(e.target as Node)) setOpen(false, false);
  });
  root.addEventListener("focusout", (e) => {
    const next = e.relatedTarget as Node | null;
    if (isOpen() && next && !root.contains(next)) setOpen(false, false);
  });
}

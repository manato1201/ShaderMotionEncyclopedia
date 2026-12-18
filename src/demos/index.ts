/* デモの一覧。src/items/<id>/demo.ts を自動で拾い、詳細を開いたときだけ読み込む(three.js ごと遅延読み込み)。 */
import type { Demo } from "./types";

const loaders = import.meta.glob<{ default: Demo }>("../items/*/demo.ts");

const idOf = (p: string): string =>
  p.replace(/^\.\.\/items\/([^/]+)\/demo\.ts$/, "$1");

export const DEMO_IDS: string[] = Object.keys(loaders).map(idOf);

export async function loadDemo(id: string): Promise<Demo> {
  const load = loaders[`../items/${id}/demo.ts`];
  if (!load) throw new Error(`デモ src/items/${id}/demo.ts がない`);
  const m = await load();
  if (m.default.id !== id)
    throw new Error(
      `src/items/${id}/demo.ts の id が ${m.default.id} になっている`,
    );
  if (m.default.models)
    await (await import("../kit/models")).preloadModels(m.default.models);
  return m.default;
}

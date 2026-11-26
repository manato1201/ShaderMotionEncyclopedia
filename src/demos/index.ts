/* デモの一覧。詳細を開いたときだけ読み込む(three.js ごと遅延読み込み)。 */
import type { Demo } from "./types";

const loaders = import.meta.glob<{ default: Demo }>([
  "./*.ts",
  "!./index.ts",
  "!./types.ts",
]);

export const DEMO_IDS: string[] = Object.keys(loaders).map((p) =>
  p.replace(/^\.\/(.+)\.ts$/, "$1"),
);

export async function loadDemo(id: string): Promise<Demo> {
  const load = loaders[`./${id}.ts`];
  if (!load) throw new Error(`デモ ${id} がない`);
  const m = await load();
  return m.default;
}

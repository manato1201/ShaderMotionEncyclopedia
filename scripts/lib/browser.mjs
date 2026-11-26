// ヘッドレス Chrome と Vite の開発サーバーを起動する共通部品(verify:render・verify:ux・posters)。
// Chrome はインストール済みのものを使う(playwright のブラウザはダウンロードしない)。
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

export function chromePath() {
  const p = CHROME_CANDIDATES.find((c) => existsSync(c));
  if (!p) throw new Error("Chrome が見つからない(CHROME_PATH で指定できる)");
  return p;
}

/** Vite の開発サーバー。url を渡されたらそれを使う(起動済みのサーバーで確かめるとき) */
export async function startServer(url) {
  if (url) return { url, close: async () => {} };
  const server = await createServer({
    root,
    logLevel: "error",
    server: { port: 0, host: "127.0.0.1" },
  });
  await server.listen();
  const addr = server.httpServer.address();
  return { url: `http://127.0.0.1:${addr.port}`, close: () => server.close() };
}

/** extraArgs で WebGL を切るなどの条件を足せる */
export async function launch(extraArgs = []) {
  return chromium.launch({
    executablePath: chromePath(),
    headless: true,
    args: [
      "--ignore-gpu-blocklist",
      "--enable-unsafe-swiftshader",
      ...extraArgs,
    ],
  });
}

export function argValue(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

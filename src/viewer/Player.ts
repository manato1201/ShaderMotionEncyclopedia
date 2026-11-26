/* 再生の操作: 最初へ・コマ戻し・再生/停止・コマ送り・時間表示・速度・シークバー。 */
import { button, el, icon, segmented } from "../ui/dom";
import type { Viewer } from "./Viewer";

export const SPEEDS = [0.25, 0.5, 1] as const;

export function createPlayer(v: Viewer): {
  root: HTMLElement;
  dispose(): void;
} {
  const root = el("div", "player panel");
  root.dataset.node = "player";
  root.dataset.title = "PLAYER · 再生";
  const row = el("div", "player-row");
  const restart = button({
    label: "最初へ",
    icon: "restart",
    cls: "btn btn--icon",
    onClick: () => v.restart(),
  });
  const back = button({
    label: "1 コマ戻す(,)",
    icon: "stepBack",
    cls: "btn btn--icon",
    onClick: () => v.step(-1),
  });
  const play = button({
    label: "再生",
    icon: "play",
    cls: "btn btn--icon btn--play",
    onClick: () => v.toggle(),
  });
  const fwd = button({
    label: "1 コマ進める(.)",
    icon: "stepFwd",
    cls: "btn btn--icon",
    onClick: () => v.step(1),
  });
  const time = el("span", "player-time mono");
  time.setAttribute("aria-live", "off");
  const speed = segmented(
    "再生速度",
    SPEEDS.map((s) => ({ id: String(s), label: `${s}×` })),
    String(v.speed),
    (s) => v.setSpeed(Number(s)),
    "seg seg--small",
  );
  row.append(restart, back, play, fwd, time, el("span", "grow"), speed.root);

  const seek = el("input", "seek");
  seek.type = "range";
  seek.min = "0";
  seek.max = String(v.loop);
  seek.step = "0.001";
  seek.setAttribute("aria-label", "時間");
  seek.addEventListener("input", () => {
    v.pause();
    v.seek(Number(seek.value));
  });
  root.append(row, seek);

  const loopText = v.loop.toFixed(2);
  const syncTime = (t: number) => {
    time.textContent = `${t.toFixed(2)}s / ${loopText}s`;
    seek.value = String(t);
    seek.style.setProperty("--p", `${(t / v.loop) * 100}%`);
  };
  const syncState = () => {
    play.replaceChildren(icon(v.playing ? "pause" : "play"));
    play.setAttribute("aria-label", v.playing ? "停止(Space)" : "再生(Space)");
    play.title = v.playing ? "停止(Space)" : "再生(Space)";
    play.setAttribute("aria-pressed", v.playing ? "true" : "false");
    speed.set(String(v.speed));
  };
  const offT = v.on("time", syncTime);
  const offS = v.on("state", syncState);
  syncTime(v.t);
  syncState();
  return {
    root,
    dispose: () => {
      offT();
      offS();
    },
  };
}
